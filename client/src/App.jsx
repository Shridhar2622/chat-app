import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";
import { ToastContainer, toast } from 'react-toastify';
const socket = io("http://localhost:3000");

function Users({ socketId }) {
  return (
    <div className={`w-full h-15 ${socketId == socket.id ? "bg-green-900" : "bg-slate-700"} flex items-center justify-center text-xl`}>
      {socketId == socket.id ? <div>{socketId} (you)</div> : <div>{socketId} </div>}
    </div>
  );
}

function Chat({ sender, text }) {
  return (
    <div className="mt-3 px-4 ">
      <div className="text-sm text-gray-100">{sender}</div>
      <div className="flex items-center pl-4 h-10 ">
        <span className="w-full bg-gray-500 text-white rounded text-lg">{text}</span>
      </div>
    </div>
  );
}

function App() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [users, setUsers] = useState([]);
  const [reciever, setReciever] = useState("");

  useEffect(() => {
    socket.on("user_joined", (data) => {
      setUsers(data.users);
      if (socket.id == data.id) {
        toast(`you have joined ${data.id}`);
      }
      else {
        toast(`New user joined ${data.id}`);
      }
    })
    socket.on("user_left", (data) => {
      setUsers(data.users);
      toast.info(`user left ${data.id}`);
    })



    socket.on("sent_message", (data) => {

      setMessages(data);
    })
    return () => {
      socket.off("user_joined");
      socket.off("user_left");
      socket.off("sent_message");

    }
  }, [])

  //messages sent
  function handleMessages() {
    socket.emit("message", { message, reciever })
  }

  return (
    <div className="flex items-center justify-center h-screen gap-3 flex-col bg-slate-900 text-white">
      <ToastContainer />
      <div className="flex gap-12">
        {/* USERS PANEL */}
        <div className="w-80 h-[600px] border-white border-2 flex flex-col overflow-auto">
          <h1 className="h-10 text-center text-2xl border-b text-white">Users</h1>

          <div className="flex flex-col gap-2">
            {users && users.map((data) => {
              return <Users key={data} socketId={data} />
            })}
          </div>

        </div>
        {/* CHAT PANEL */}
        <div className="w-[600px] h-[600px] border-2 flex flex-col overflow-auto">
          <h1 className="text-center h-10 text-3xl border-b">Messages</h1>
          {messages && messages.map((data, index) => {
            if (data.reciever === "everyone") {
              return <Chat key={index} sender={data.id} text={data.message} />;
            }
            if (data.reciever === socket.id  || data.id==socket.id) {
              return <Chat key={index} sender={data.id} text={data.message} />;
            }

            return null;
          })}
        </div>
      </div>
      {/* INPUT */}
      <div className="flex gap-4">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter your message"
          className="w-[600px] h-12 border px-3"
        />
        <input
          value={reciever}
          onChange={(e) => setReciever(e.target.value)}
          placeholder="Enter a specific user id or empty to send everyone"
          className="w-100 h-12 border px-3"
        />
        <button
          onClick={handleMessages}
          className="w-32 text-xl bg-blue-600 text-white cursor-pointer"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;