export const successResponse = (statusCode, status, message, data, token=null, res) => {

    return res.status(statusCode).json({
        status:status,
        message:message,
        data:data,
        token:token
    })
}