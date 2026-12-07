import {ConflictException, ForbiddenException, Injectable, NotFoundException, Scope} from '@nestjs/common';
import { UserRepository } from './user.repository.js';
import { User } from './user.entity.js';
import { UserSaveDto } from './dto/requests/user.save-dto.js';
import { UserDto } from './dto/responses/user.dto.js';
import { UserMapper } from './dto/user.mapper.js';
import { Room } from '../room/room.entity.js';
import { NotFoundError } from 'rxjs';

@Injectable({scope:Scope.DEFAULT})

class UserService{
    constructor(
        private readonly repository: UserRepository,
        private readonly userMapper: UserMapper,
    ){}
    async createUser(userSaveDto: UserSaveDto): Promise<UserDto>{
        const user: User = this.userMapper.mapDtoToEntity(userSaveDto);
        user.active = true;
        user.room = null;
        await this.repository.save(user);
        return this.userMapper.mapEntityToDto(user);
    }
    async findAllActiveUsers(): Promise<UserDto[]>{
        const userList: User[] = await this.repository.findAllActiveUsers();
        return this.userMapper.mapEntityListToDtoList(userList);
    }
    async findEntityById(id: number): Promise<User>{
        const entity: User | null = await this.repository.findUserById(id);
        if (!entity) {
            throw new NotFoundException(`The user with id ${id} is not in the database`);
        }

        
        return entity;
        // if (!entity) {
        //     throw new NotFoundException(`The user with id ${id} is not in the database`);
        // }
        // if (!entity.active){
        //     throw new NotFoundException(`The user with id ${id} has been deleted.`)
        // }
        // return entity;
        
    }
    async findUserById(id: number): Promise<UserDto>{
        const entity: User = await this.findEntityById(id);
        if (!entity.active){
            throw new NotFoundException(`The user with id ${id} has been deleted.`)
        }
        return this.userMapper.mapEntityToDto(entity);
    }
    async deleteById (id: number): Promise<void>{
        const entity: User = await this.findEntityById(id);
        if (!entity.active){
            throw new NotFoundException(`The user with id ${id} has already been deleted.`)
        }
        entity.active = false;
        await this.repository.save(entity);
        }
    
    async restoreById(id: number): Promise<void>{
        const entity: User = await this.findEntityById(id);
        if (!entity.active){
            entity.active = true;
            await this.repository.save(entity);
        } else {
            throw new ConflictException(`The existing user cannot be restored`)
        }
    }
    async checkEligibilityUser(userEntity: User): Promise<boolean>{
        if (!userEntity.active){
            throw new NotFoundException(`The user with id ${userEntity.id} no longer exists.`);
        }
        if (userEntity.room){
            throw new ForbiddenException(`The user with id ${userEntity.id} has already booked a room.`)
        }
        return true;
    }
    async setAvailableRoomToActiveUser(userEntity: User, roomEntity:Room): Promise<UserDto>{
        userEntity.room = roomEntity;
        await this.repository.save(userEntity);
        return this.userMapper.mapEntityToDto(userEntity);
    }
    async setRoomToNull(id: number): Promise<number>{
        const userEntity: User = await this.findEntityById(id);
        if (!userEntity.active){
            throw new NotFoundException(`The user with id ${id} is no longer in the db.`)
        }
        if(!userEntity.room){
            throw new NotFoundException(`The user with id ${id} has no revervation.`);
        }
        const roomId: number = userEntity.room.id;
        userEntity.room = null;
        await this.repository.save(userEntity);
        return roomId;

    }
}

export {UserService};