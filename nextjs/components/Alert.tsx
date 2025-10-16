"use client";

import { useEffect, useState } from "react";

interface AlertProps {
  message: string;
  type?: "success" | "error" | "info";
}

export default function Alert({ message, type = "info" }: AlertProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const alertClass =
    type === "success"
      ? "alert-success"
      : type === "error"
      ? "alert-error"
      : "alert-info";

  return (
    <div role="alert" className={`alert ${alertClass} shadow-lg mb-4`}>
      <span>{message}</span>
    </div>
  );
}
