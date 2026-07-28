import http from 'k6/http';

export default function () {

    const params = {
        headers: {
            Authorization: "Bearer YOUR_JWT_TOKEN"
        }
    };

    http.get(
        "https://ordermate-final-3.onrender.com/api/orders",
        params
    );

}