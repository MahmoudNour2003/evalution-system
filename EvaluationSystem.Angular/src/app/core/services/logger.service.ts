import { Injectable } from '@angular/core';

export enum LogLevel { DEBUG, INFO, WARN, ERROR }

@Injectable({ providedIn: 'root' })
export class LoggerService {
  private readonly minLevel = LogLevel.DEBUG;

  log(level: LogLevel, message: string, data?: unknown): void {
    if (level < this.minLevel) return;
    const labels = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
    const fn = level >= LogLevel.ERROR
      ? console.error
      : level >= LogLevel.WARN
        ? console.warn
        : console.log;
    queueMicrotask(() => fn(`[${labels[level]}] ${message}`, data ?? ''));
  }
}
