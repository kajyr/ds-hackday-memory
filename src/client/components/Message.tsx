import React, { useEffect } from "react";
import { MessageType } from "../types";

interface MessageProps {
  text: string;
  type: MessageType;
  onClose: () => void;
}

export const Message: React.FC<MessageProps> = ({ text, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getBackgroundColor = () => {
    switch (type) {
      case "warning":
        return "rgba(255, 152, 0, 0.9)";
      case "info":
        return "rgba(33, 150, 243, 0.9)";
      default:
        return "rgba(76, 175, 80, 0.9)";
    }
  };

  return (
    <div className="message" style={{ background: getBackgroundColor() }}>
      {text}
    </div>
  );
};
