const validateRegister = (body = {}) => {
    const { name, email, password } = body;

    if (!name || !name.trim()) {
        return "Name is required";
    }

    if (!email || !email.trim()) {
        return "Email is required";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return "Invalid email address";
    }

    if (!password || password.length < 6) {
        return "Password must be at least 6 characters";
    }

    return null;
};

const validateLogin = (body = {}) => {
    const { email, password } = body;

    if (!email || !email.trim()) {
        return "Email is required";
    }

    if (!password) {
        return "Password is required";
    }

    return null;
};

module.exports = {
    validateRegister,
    validateLogin
};