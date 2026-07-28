import http from 'k6/http';
import { check } from 'k6';

export const options = {
  stages: [
    { duration: "1m", target: 200 },
    { duration: "1m", target: 400 },
    { duration: "1m", target: 500 },
    { duration: "1m", target: 0 },
  ],
};

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZGM3NGE0NjEyNDJkNTFmMjI0ODJkOCIsImlhdCI6MTc4NDYxMzU5OCwiZXhwIjoxNzg1MjE4Mzk4fQ.rmHilMhE5fuFddSznJhEqQGmrvWZY2vdWiBvq7rCDx4";

export default function () {
  const params = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const res = http.get(
    "https://ordermate-final-3.onrender.com/api/orders",
    params
  );

  check(res, {
    "Status is 200": (r) => r.status === 200,
  });
}