const crypto = require('crypto');

const ACQUISITION_URL = process.env.ACQUISITION_URL;
const PREDICTION_URL = process.env.PREDICTION_URL;
const TIMEOUT_MS = 30000;

// POST con JSON. Errores: 504 si hay timeout, 502 si el servicio falla.
async function postJson(url, body) {
    let response;

    try {
        response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(TIMEOUT_MS)
        });
    } catch (error) {
        const err = new Error(`No se pudo contactar con ${url}`);
        err.status = error.name === 'TimeoutError' ? 504 : 502;
        throw err;
    }

    if (!response.ok) {
        const err = new Error(`Error ${response.status} desde ${url}`);
        err.status = 502;
        throw err;
    }

    return response.json();
}

async function execute() {
    const correlationId = crypto.randomUUID();

    // 1. Adquirir y guardar una muestra nueva
    const sample = await postJson(ACQUISITION_URL, {});

    // 2. Pedir la predicción con las features sin normalizar
    const result = await postJson(PREDICTION_URL, {
        features: sample.features,
        meta: {
            dataId: sample.dataId,
            source: 'orchestrator',
            correlationId: correlationId
        }
    });

    // 3. Respuesta compacta según el contrato
    return {
        dataId: sample.dataId,
        predictionId: result.predictionId,
        prediction: result.prediction,
        timestamp: result.timestamp
    };
}

module.exports = {
    execute
};