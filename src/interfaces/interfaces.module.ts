import { Module } from '@nestjs/common';
import { HttpModule } from './http/http.module.js';

@Module({
  imports: [HttpModule],
  exports: [HttpModule],
})
export class InterfacesModule {}
