import { CreateRoleReqDto } from '@/api/access/roles/dtos/create-role.req.dto';
import { RoleResDto } from '@/api/access/roles/dtos/role.res.dto';
import { UpdateRoleReqDto } from '@/api/access/roles/dtos/update-role.req.dto';
import { RoleEntity } from '@/api/access/roles/entities/role.entity';
import { RoleMapper } from '@/api/access/roles/roles.mapper';
import { BaseService } from '@/api/base/base.service';
import { Injectable } from '@nestjs/common';
import { RolesRepository } from './roles.repository';

@Injectable()
export class RolesService extends BaseService<
  RoleEntity,
  RoleResDto,
  CreateRoleReqDto,
  UpdateRoleReqDto
> {
  constructor(private rolesRepository: RolesRepository) {
    super(rolesRepository);
  }

  async create(_reqDto: CreateRoleReqDto): Promise<RoleResDto> {
    const role = RoleMapper.toCreateEntity(_reqDto);
    await this.rolesRepository.save(role);
    return RoleMapper.toDto(role);
  }

  async update(_id: string, _reqDto: UpdateRoleReqDto): Promise<boolean> {
    const roleForUpdate = await this.rolesRepository.findOneByOrFail({
      id: _id,
    });

    await this.rolesRepository.save(
      RoleMapper.toUpdateEntity(roleForUpdate, _reqDto),
    );
    return true;
  }
}
