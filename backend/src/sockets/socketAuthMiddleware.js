const { verifyTokenAndLoadUser } = require('../services/authService');

/**
 * @desc    Socket.IO middleware to verify JWTs during the handshake
 */
const socketProtect = async (socket, next) => {
    try {
        // 1. Extract the token from the Socket.IO auth payload
        const token = socket.handshake.auth?.token;

        if (!token) {
            // next(new Error) tells Socket.IO to instantly reject the connection
            return next(new Error('Authentication error: No token provided'));
        }

        const user = await verifyTokenAndLoadUser(token);

        // 4. Attach the user to the socket object!
        // This is exactly like setting req.user in Express. 
        // Now, every event listener knows EXACTLY who this socket belongs to.
        socket.user = user;

        // 5. Let them in
        next();

    } catch (error) {
        console.error('Socket Auth Error:', error.message);
        return next(new Error('Authentication error: Invalid token'));
    }
};

module.exports = { socketProtect };
