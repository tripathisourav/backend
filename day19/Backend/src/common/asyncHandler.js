// Async controller ka thrown/rejected error next(err) me convert karta hai taki
// har route me try/catch likhne ki zarurat na pade aur error central handler tak pahuche.
// (Express 5 khud bhi rejected promise forward karta hai, wrapper se intent clear rehta hai.)

const asyncHandler = (handler) => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
};

module.exports = { asyncHandler };
