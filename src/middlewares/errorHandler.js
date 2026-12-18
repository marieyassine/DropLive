const errorHandler = (err, req, res, next) => {
    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
            message: "File too large"  }); }

    if (err.message === "Invalid file type") {
        return res.status(400).json({
            message: "Invalid file type"  });}

    return res.status(500).json({
        message: "Internal server error" });
};

module.exports = errorHandler;