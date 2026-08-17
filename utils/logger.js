function logInfo(message) {
    console.log(
        `[INFO] ${message}`
    );
}

function logWarning(message) {
    console.warn(
        `[WARNING] ${message}`
    );
}

function logError(
    message,
    error = null
) {
    console.error(
        `[ERROR] ${message}`,
        error || ""
    );
}

function logViolation(message) {
    console.log(
        `[VIOLATION] ${message}`
    );
}

module.exports = {
    logInfo,
    logWarning,
    logError,
    logViolation
};