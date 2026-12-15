
export default function socketHandler(io, supabase) {

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const { data, error } = await supabase.auth.getUser(token);

            if (error || !data.user) {
                return next(new Error("Invalid authentication"));
            }

            socket.user = data.user;
            next();

        } catch (error) {
            next(new Error("Authentication failed"));
        }
    });

    io.on("connection", (socket) => {

        console.log("User connected:", socket.user.id);

        socket.on("join-session", async (sessionId, callback) => {
            try {
                const { data: session, error } = await supabase
                    .from("sessions")
                    .select("id, mentor_id, student_id")
                    .eq("id", sessionId)
                    .single();

                if (
                    error ||
                    !session ||
                    ![session.mentor_id, session.student_id]
                        .includes(socket.user.id)
                ) {
                    return callback?.({
                        success: false,
                        message: "Access denied"
                    });
                }

                socket.join(sessionId);

                callback?.({
                    success: true
                });

            } catch (error) {
                callback?.({
                    success: false,
                    message: "Unable to join session"
                });
            }
        });

        socket.on("send-message", async (message) => {
            try {
                const { sessionId, content } = message || {};

                if (
                    typeof sessionId !== "string" ||
                    typeof content !== "string" ||
                    !content.trim() ||
                    content.length > 5000
                ) return;

                const { data: session } = await supabase
                    .from("sessions")
                    .select("mentor_id, student_id")
                    .eq("id", sessionId)
                    .single();

                if (
                    !session ||
                    ![session.mentor_id, session.student_id]
                        .includes(socket.user.id) ||
                    !socket.rooms.has(sessionId)
                ) return;

                const { data, error } = await supabase
                    .from("messages")
                    .insert({
                        session_id: sessionId,
                        sender_id: socket.user.id,
                        content: content.trim()
                    })
                    .select()
                    .single();

                if (!error) {
                    io.to(sessionId).emit("receive-message", data);
                }

            } catch (error) {
                console.error("Message error:", error.message);
            }
        });

        socket.on("webrtc-offer", ({ sessionId, offer } = {}) => {
            if (sessionId && socket.rooms.has(sessionId)) {
                socket.to(sessionId).emit("webrtc-offer", {
                    offer,
                    senderId: socket.user.id
                });
            }
        });

        socket.on("webrtc-answer", ({ sessionId, answer } = {}) => {
            if (sessionId && socket.rooms.has(sessionId)) {
                socket.to(sessionId).emit("webrtc-answer", {
                    answer,
                    senderId: socket.user.id
                });
            }
        });

        socket.on("webrtc-ice-candidate", ({ sessionId, candidate } = {}) => {
            if (sessionId && socket.rooms.has(sessionId)) {
                socket.to(sessionId).emit("webrtc-ice-candidate", {
                    candidate,
                    senderId: socket.user.id
                });
            }
        });

        socket.on("leave-session", (sessionId) => {
            if (typeof sessionId === "string") {
                socket.leave(sessionId);
            }
        });

        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.user.id);
        });

    });
}
