import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, string[]>();

  constructor(private consultationsService: ConsultationsService) {}

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      const sockets = this.userSockets.get(userId) || [];
      sockets.push(client.id);
      this.userSockets.set(userId, sockets);
      client.join(`user:${userId}`);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      const sockets = this.userSockets.get(userId) || [];
      const idx = sockets.indexOf(client.id);
      if (idx > -1) sockets.splice(idx, 1);
      if (sockets.length === 0) this.userSockets.delete(userId);
      else this.userSockets.set(userId, sockets);
    }
  }

  @SubscribeMessage('join-consultation')
  handleJoinConsultation(@ConnectedSocket() client: Socket, @MessageBody() data: { consultationId: string }) {
    client.join(`consultation:${data.consultationId}`);
  }

  @SubscribeMessage('leave-consultation')
  handleLeaveConsultation(@ConnectedSocket() client: Socket, @MessageBody() data: { consultationId: string }) {
    client.leave(`consultation:${data.consultationId}`);
  }

  @SubscribeMessage('send-message')
  async handleMessage(@ConnectedSocket() client: Socket, @MessageBody() data: { consultationId: string; senderId: string; type?: string; content?: string; fileUrl?: string }) {
    const message = await this.consultationsService.sendMessage(BigInt(data.consultationId), BigInt(data.senderId), {
      type: data.type as any,
      content: data.content,
      fileUrl: data.fileUrl,
    });
    this.server.to(`consultation:${data.consultationId}`).emit('new-message', message);
  }

  @SubscribeMessage('consultation-status')
  async handleStatusUpdate(@ConnectedSocket() client: Socket, @MessageBody() data: { consultationId: string; status: string }) {
    await this.consultationsService.updateStatus(BigInt(data.consultationId), data.status);
    this.server.to(`consultation:${data.consultationId}`).emit('status-changed', { consultationId: data.consultationId, status: data.status });
  }
}
