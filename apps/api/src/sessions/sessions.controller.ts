import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Inject,
  Param,
  Post,
  Put,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import type {
  ActiveSessionResponse,
  SessionHistoryResponse,
  SessionListResponse,
  SessionSummary,
  ShareLink,
  WorkoutSession,
} from '@strive/api-interfaces';
import { VALIDATION_PIPE_OPTIONS } from '../common/validation-pipe.constants.js';
import { DeviceId, DeviceIdGuard } from '../device-id/index.js';
import { SaveSetResultDto } from './save-set-result.dto.js';
import { SessionIdDto } from './session-id.dto.js';
import { SessionRepository } from './session.repository/index.js';
import { SetResultParamsDto } from './set-result-params.dto.js';
import { StartSessionDto } from './start-session.dto.js';

@Controller('sessions')
@UseGuards(DeviceIdGuard)
export class SessionsController {
  constructor(@Inject(SessionRepository) private readonly sessions: SessionRepository) {}

  @Get('active')
  @Header('Cache-Control', 'no-store')
  async active(@DeviceId() deviceId: string): Promise<ActiveSessionResponse> {
    return { session: await this.sessions.findActive(deviceId) };
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(@DeviceId() deviceId: string): Promise<SessionListResponse> {
    return { sessions: await this.sessions.findFinished(deviceId) };
  }

  @Post()
  start(
    @DeviceId() deviceId: string,
    @Body(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: StartSessionDto }))
    body: StartSessionDto,
  ): Promise<WorkoutSession> {
    return this.sessions.start(deviceId, body.workoutId);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  async get(
    @DeviceId() deviceId: string,
    @Param(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: SessionIdDto }))
    params: SessionIdDto,
  ): Promise<WorkoutSession | null> {
    return this.sessions.findOwnedForRead(deviceId, params.id);
  }

  @Get(':id/summary')
  @Header('Cache-Control', 'no-store')
  async summary(
    @DeviceId() deviceId: string,
    @Param(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: SessionIdDto }))
    params: SessionIdDto,
  ): Promise<SessionSummary | null> {
    return this.sessions.findSummaryForRead(deviceId, params.id);
  }

  @Get(':id/history')
  @Header('Cache-Control', 'no-store')
  history(
    @DeviceId() deviceId: string,
    @Param(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: SessionIdDto }))
    params: SessionIdDto,
  ): Promise<SessionHistoryResponse> {
    return this.sessions.getHistory(deviceId, params.id);
  }

  @Put(':id/sets/:workoutExerciseId/:setNumber')
  saveSet(
    @DeviceId() deviceId: string,
    @Param(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: SetResultParamsDto }))
    params: SetResultParamsDto,
    @Body(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: SaveSetResultDto }))
    body: SaveSetResultDto,
  ): Promise<WorkoutSession> {
    return this.sessions.saveSetResult({
      deviceId,
      params: {
        sessionId: params.id,
        workoutExerciseId: params.workoutExerciseId,
        setNumber: params.setNumber,
      },
      payload: body,
    });
  }

  @Post(':id/finish')
  @HttpCode(200)
  finish(
    @DeviceId() deviceId: string,
    @Param(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: SessionIdDto }))
    params: SessionIdDto,
  ): Promise<WorkoutSession> {
    return this.sessions.finish(deviceId, params.id);
  }

  @Post(':id/share')
  share(
    @DeviceId() deviceId: string,
    @Param(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: SessionIdDto }))
    params: SessionIdDto,
  ): Promise<ShareLink> {
    return this.sessions.getOrCreateShare(deviceId, params.id);
  }

  @Delete(':id/share')
  @HttpCode(204)
  async revokeShare(
    @DeviceId() deviceId: string,
    @Param(new ValidationPipe({ ...VALIDATION_PIPE_OPTIONS, expectedType: SessionIdDto }))
    params: SessionIdDto,
  ): Promise<void> {
    await this.sessions.revokeShare(deviceId, params.id);
  }
}
