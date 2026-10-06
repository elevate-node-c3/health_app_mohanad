import { Body, Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { authenticationGuard } from '../../common/guards/authentication.js';
import { CatalogueService } from './catalogue.service.js';
import User from '../../common/decorators/user.decorator.js';
import { Users as userSchema } from '../../database/models/users.model.js';
import { AuthorizationGuard } from '../../common/guards/authorization.js';
import { accessRolesMetaDate } from '../../common/metadata/accessRoles.metadata.js';
import { userRole } from '../../common/enum/user.Role.enum.js';
import { ratingDTO } from './DTO/rating.dto.js';

@Controller('catalogue')
export class CatalogueController {
  constructor(private readonly _catalogue: CatalogueService) {}
  @UseGuards(authenticationGuard)
  @Get('/home')
  async home(@User() user: userSchema) {
    return await this._catalogue.getHome(user);
  }

  @accessRolesMetaDate([userRole.user])
  @UseGuards(authenticationGuard, AuthorizationGuard)
  @Get('/favorites/:doctorId')
  async FavoriteDoctor(
    @User() user: userSchema,
    @Param() doctorId: string,
    @Query() flag: string,
  ) {
    return await this._catalogue.favoriteADoctor(user, doctorId, flag);
  }

  @accessRolesMetaDate([userRole.user])
  @UseGuards(authenticationGuard, AuthorizationGuard)
  @Get('/favorites/:doctorId')
  async reviewDoctor(
    @User() user: userSchema,
    @Body() dto: ratingDTO,
    @Param('doctorId') doctorId: string,
  ) {
    return await this._catalogue.reviewDoctor(dto, user, doctorId);
  }

  @Get('/articles')
  async getAllArticles() {
    return await this._catalogue.getArticles();
  }
  @Get('/articles/:articleId')
  async getArticleById(@Param('articleId') articleId: string) {
    return await this._catalogue.getArticleById(articleId);
  }

  @UseGuards(authenticationGuard)
  @Get('/search')
  async search(
    @Query('searchTerm') searchTerm: string,
    @User() user: userSchema,
  ) {
    return await this._catalogue.search(user, searchTerm, {} as any, {});
  }

  @Get('/location/:id')
  async getLocation(@Param('id') id : string){
    return await this._catalogue.getClinicLocation(id);
  }
}
