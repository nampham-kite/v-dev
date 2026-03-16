import { CreateRoleReqDto } from '@/api/access/roles/dtos/create-role.req.dto';
import { RoleResDto } from '@/api/access/roles/dtos/role.res.dto';
import { UpdateRoleReqDto } from '@/api/access/roles/dtos/update-role.req.dto';
import { RolesService } from '@/api/access/roles/roles.service';
import { TOKEN_NAME } from '@/api/auth/auth.constant';
import { PageOptionsDto } from '@/common/dto/offset-pagination/page-options.dto';
import { OffsetPaginatedDto } from '@/common/dto/offset-pagination/paginated.dto';
import { ApiAuth } from '@/decorators/http.decorators';
import { HasPermissions } from '@/decorators/permission.decorator';
import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('Roles')
@ApiBearerAuth(TOKEN_NAME)
@Controller({
  path: 'access/roles',
  version: '1',
})
export class RolesController {
  constructor(private rolesService: RolesService) {}

  @ApiAuth({
    type: RoleResDto,
    summary: 'Get list roles',
    isPaginated: true,
  })
  @HasPermissions(
    'admin.access.roles.read',
    'admin.access.roles.create',
    'admin.access.roles.update',
  )
  @Get()
  public getRoles(
    @Query() pagination: PageOptionsDto,
  ): Promise<OffsetPaginatedDto<RoleResDto>> {
    return this.rolesService.findMany(pagination);
  }

  @ApiAuth({ type: RoleResDto, summary: 'Find role by id' })
  @ApiParam({ name: 'id', type: 'String' })
  @HasPermissions(
    'admin.access.roles.read',
    'admin.access.roles.create',
    'admin.access.roles.update',
    'admin.access.roles.delete',
  )
  @Get('/:id')
  public getRoleById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RoleResDto> {
    return this.rolesService.findById(id);
  }

  @ApiAuth({
    type: RoleResDto,
    summary: 'Create role',
    statusCode: HttpStatus.CREATED,
  })
  @HasPermissions('admin.access.roles.create')
  @Post()
  public createRole(@Body() roleDto: CreateRoleReqDto): Promise<RoleResDto> {
    return this.rolesService.create(roleDto);
  }

  @ApiAuth({ type: RoleResDto, summary: 'Update role' })
  @ApiParam({ name: 'id', type: 'String' })
  @HasPermissions('admin.access.roles.update')
  @Patch('/:id')
  public updateRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() roleDto: UpdateRoleReqDto,
  ): Promise<boolean> {
    return this.rolesService.update(id, roleDto);
  }

  @ApiAuth({
    summary: 'Delete role',
    errorResponses: [400, 401, 403, 404, 500],
  })
  @ApiParam({ name: 'id', type: 'String' })
  @HasPermissions('admin.access.roles.delete')
  @Put('/:id')
  public deleteRole(@Param('id', ParseUUIDPipe) id: string): Promise<boolean> {
    return this.rolesService.delete(id, true);
  }
}
