// No route matched the address
const notFound = (req, res) => {
    res.status(404).json({ message: `No route for ${req.method} ${req.originalUrl}` });
};

// Every error in the project comes here
const errorHandler = (error, req, res, next) => {
    // The answer was already started, so let Express close it
    if (res.headersSent) return next(error);

    // A rule in a model was broken: one message for each field
    if (error.name === "ValidationError") {
        const errors = {};
        for (const [path, fieldError] of Object.entries(error.errors)) {
            const field = path.split(".").pop(); // "shippingAddress.city" -> "city"
            const label = field.charAt(0).toUpperCase() + field.slice(1); // "stock" -> "Stock"
            errors[field] =
                fieldError.name === "CastError" ? `${label} is not valid` : fieldError.message;
        }
        return res.status(400).json({ message: "Please check the form", errors });
    }

    // A value has the wrong type, such as a wrong id
    if (error.name === "CastError") {
        return res.status(400).json({ message: `${error.path} is not valid` });
    }

    // A unique value is already in the database
    if (error.code === 11000) {
        const field = Object.keys(error.keyValue || {})[0] || "value";
        const message = `This ${field} already exists`;
        return res.status(400).json({ message, errors: { [field]: message } });
    }

    // The request itself is wrong, such as broken JSON
    if (error.status >= 400 && error.status < 500) {
        return res.status(error.status).json({ message: "The request is not valid" });
    }

    // Anything else is our problem: details in the terminal, not in the browser
    console.error(error);
    res.status(500).json({ message: "Something went wrong. Please try again" });
};

module.exports = { notFound, errorHandler };