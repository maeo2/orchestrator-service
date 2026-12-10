const orchestratorService = require('../services/orchestrator.service');

function health(req, res) {
    res.status(200).json({
        status: 'ok',
        service: 'orchestrator-service'
    });
}

async function execute(req, res) {
    try {
        const result = await orchestratorService.execute();
        res.status(200).json(result);
    } catch (error) {
        console.error(error);

        const status = error.status || 500;
        const message = status === 504
            ? 'Gateway Timeout'
            : status === 502
                ? 'Bad Gateway'
                : 'Internal Server Error';

        res.status(status).json({ message });
    }
}

module.exports = {
    health,
    execute
};