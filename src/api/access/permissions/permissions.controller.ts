import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';

import { CreatePermissionReqDto } from '@/api/access/permissions/dtos/create-permission.req.dto';
import { PermissionResDto } from '@/api/access/permissions/dtos/permission.res.dto';
import { UpdatePermissionReqDto } from '@/api/access/permissions/dtos/update-permission.req.dto';
import { RoleResDto } from '@/api/access/roles/dtos/role.res.dto';
import { TOKEN_NAME } from '@/api/auth/auth.constant';
import { PageOptionsDto } from '@/common/dto/offset-pagination/page-options.dto';
import { OffsetPaginatedDto } from '@/common/dto/offset-pagination/paginated.dto';
import { ApiAuth } from '@/decorators/http.decorators';
import { HasPermissions } from '@/decorators/permission.decorator';
import { PermissionsService } from './permissions.service';

@ApiTags('Permissions')
@ApiBearerAuth(TOKEN_NAME)
@Controller({
  path: 'access/permissions',
  version: '1',
})
export class PermissionsController {
  constructor(private permissionsService: PermissionsService) {}

  @ApiAuth({
    type: RoleResDto,
    summary: 'Get list permissions',
    isPaginated: true,
  })
  @HasPermissions(
    'admin.access.permissions.read',
    'admin.access.permissions.create',
    'admin.access.permissions.update',
    'admin.access.roles.create',
    'admin.access.roles.update',
  )
  @Get()
  public findAllPermissions(
    @Query() pagination: PageOptionsDto,
  ): Promise<OffsetPaginatedDto<PermissionResDto>> {
    return this.permissionsService.findMany(pagination);
  }

  @ApiAuth({ type: PermissionResDto, summary: 'Find permission by id' })
  @ApiParam({ name: 'id', type: 'String' })
  @HasPermissions(
    'admin.access.permissions.read',
    'admin.access.permissions.create',
    'admin.access.permissions.update',
    'admin.access.roles.create',
    'admin.access.roles.update',
  )
  @Get('/:id')
  public findPermission(@Param('id') id: string): Promise<PermissionResDto> {
    return this.permissionsService.findById(id);
  }

  @ApiAuth({
    type: PermissionResDto,
    summary: 'Create permission',
    statusCode: HttpStatus.CREATED,
  })
  @HasPermissions('admin.access.permissions.create')
  @Post()
  public createPermission(
    @Body() permissionDto: CreatePermissionReqDto,
  ): Promise<PermissionResDto> {
    return this.permissionsService.create(permissionDto);
  }

  @ApiAuth({ type: PermissionResDto, summary: 'Update permission' })
  @ApiParam({ name: 'id', type: 'String' })
  @HasPermissions('admin.access.permissions.update')
  @Put('/:id')
  public updatePermission(
    @Param('id') id: string,
    @Body() permissionDto: UpdatePermissionReqDto,
  ): Promise<boolean> {
    return this.permissionsService.update(id, permissionDto);
  }
}
