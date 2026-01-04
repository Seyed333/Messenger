import * as signalR from "@microsoft/signalr";

export const chatHub = new signalR.HubConnectionBuilder()
  .withUrl("http://localhost:5000/hubs/chat", {
    withCredentials: true,
  })
  .withAutomaticReconnect()
  .build();