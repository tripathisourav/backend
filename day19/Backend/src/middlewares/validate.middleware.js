const { ApiError } = require('../common/ApiError');

// Zod schema se params/query/body validate karta hai.
// Parsed (trimmed/lowercased) data req.validated me rakhte hain, kyunki Express 5 me
// req.query sirf getter hai (direct assign nahi kar sakte) aur raw req.body ko touch nahi karte.

function validate(schemas) {
    const keys = ['params', 'query', 'body'].filter((key) => Boolean(schemas[key]));

    return (req, res, next) => {
        const validated = {};

        for (const key of keys) {
            // Query/params missing ho sakte hain; body parser bhi undefined chhod deta hai
            const source = req[key] ?? {};

            if (typeof source !== 'object' || Array.isArray(source)) {
                return next(ApiError.validation('Invalid request data', { [key]: `${key} must be an object` }));
            }

            const result = schemas[key].safeParse(source);

            if (!result.success) {
                const fields = {};

                for (const issue of result.error.issues) {
                    const field = issue.path.length ? issue.path.join('.') : key;

                    // Ek field par pehla error hi dikhana hai
                    if (!fields[field]) fields[field] = issue.message;
                }

                return next(ApiError.validation('Please fix the highlighted fields', fields));
            }

            validated[key] = result.data;
        }

        req.validated = validated;
        next();
    };
}

module.exports = { validate };
