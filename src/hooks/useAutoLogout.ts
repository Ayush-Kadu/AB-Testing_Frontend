import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Me from "../../src/services/authServices";
import apiCall from "../../src/utils/apiInterceptor";

const AutoLogoutWrapper = () => {
    const [timeout, setTimeoutDuration] = useState<number | null>(null);
    const timerRef = useRef<number | null>(null);
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            const ipData = await fetch("https://api.ipify.org?format=json");
            const convertIp = await ipData.json();
            const data = { IP: convertIp?.ip, method: 'Automatic' };

            const responseData: any = await apiCall.post("/auth/logout/history", data);
            if (!responseData?.success) {
                console.log("Error logging out history");
            }
        } catch (error) {
            console.error("Auto logout error:", error);
        } finally {
            localStorage.clear();
            navigate("/");
        }
    };

    const resetTimer = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        if (timeout) {
            timerRef.current = window.setTimeout(() => {
                handleLogout();
            }, timeout);
        }
    };

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user: any = await Me();
                const minutes = user?.user?.logoutTime || 15;
                setTimeoutDuration(minutes * 60 * 1000);
            } catch (err) {
                console.error("Auto logout user fetch failed:", err);
            }
        };

        fetchUser();
    }, []);

    useEffect(() => {
        if (!timeout) return;

        const activityEvents = ["mousemove", "keydown", "click", "scroll"];
        activityEvents.forEach((event) => window.addEventListener(event, resetTimer));

        resetTimer();

        return () => {
            activityEvents.forEach((event) => window.removeEventListener(event, resetTimer));
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [timeout]);

    return null;
};

export default AutoLogoutWrapper;
