import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { RoomModule } from './modules/room/room.module.js';
import { DBModule } from './utils/db.js';
import { UserModule } from './modules/user/user.module.js';
import { LoggerMiddleware } from './common/middleware/logger/logger.middleware.js';
import { UserController } from './modules/user/user.controller.js';
import { DataSource } from 'typeorm';


@Module({
  imports: [RoomModule,DBModule, UserModule],
  controllers: [],
  providers: [],
})
//NestModule configers middleware. It has a method called configure() in which middleware is registered
//consumer is an object by NestJs that provides two methods:
//.apply(middleware) - for selecting middleware;
//.forRoutes() - for specifiying to which routes middleware should be applied.
export class AppModule implements NestModule{
  constructor(
    private dataSource: DataSource
  ){
    console.log(`The name of the db is ${dataSource.driver.database}`)
  }
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware)
    //.forRoutes('user');
    //.forRoutes({path: "user", method: RequestMethod.PUT,});
    .forRoutes(UserController);
  }
}

// import { Module } from '@nestjs/common';
// import {CarsModule} from './modules/cars/cars.module.js';
// import {PoliciesModule} from './modules/policies/policies.module.js';
// import {UserModule} from './modules/users/users.module.js';
// import {DBModule} from './utils/db.js';

// @Module({
//   imports: [CarsModule,PoliciesModule,UserModule, DBModule],
// })
// export class AppModule {}