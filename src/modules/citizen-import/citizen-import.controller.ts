import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CitizenImportService } from './citizen-import.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { saveBufferFileToTempDirectory, throwError } from 'src/common/helpers';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserEntity } from 'src/common/entities/user.entity';
import { CitizenImportDto } from './dto/citizen-import.dto';
import { CitizenImportCommitDto } from './dto/citizen-import-commit.dto';
import { PERMISSIONS } from '../role/permissions';
import { BaseDeleteDto } from 'src/common/base/dto/base-delete.dto';
import { CheckPermission } from 'src/common/decorators/check-permission.decorator';
import { CitizenImportListDto } from './dto/citizen-import-list.dto';
import { RecruitmentPeriodService } from '../recruitment-period/recruitment-period.service';
import { I18nService } from 'nestjs-i18n';

@Controller('citizen-import')
@ApiTags('Citizen Imports')
@ApiBearerAuth()
export class CitizenImportController {
  constructor(
    private readonly citizenImportService: CitizenImportService,
    private readonly recruitmentPeriodService: RecruitmentPeriodService,
    private readonly i18n: I18nService,
  ) {}

  @Post('import/analyze')
  @UseInterceptors(FileInterceptor('file_upload'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file_upload', 'import_type'],
      properties: {
        file_upload: {
          type: 'string',
          format: 'binary',
          description: 'Excel file (.xlsx, .xls) up to 5MB',
        },
        import_type: {
          type: 'string',
          enum: ['age_17', 'age_18_27'],
          example: 'age_17',
          description: 'Type: age_17, age_18_27',
        },
        recruitment_period_id: {
          type: 'string',
          format: 'uuid',
          example: '4a8b719d-97b6-4cd1-bd47-1754a55986ee',
          description: 'Recruitment period ID',
        },
      },
    },
  })
  @CheckPermission(PERMISSIONS.citizen_import.import)
  async importAnalyze(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          // Import file excelt type: .xlsx, .xls
          new FileTypeValidator({
            fileType:
              /^application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|application\/vnd\.ms-excel$/,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() data: CitizenImportDto,
  ) {
    // Save file to temp directory
    const tempFilePath = saveBufferFileToTempDirectory(
      file.buffer,
      file.originalname,
    );
    // Check recruitment period exists
    const recruitmentPeriod = await this.recruitmentPeriodService.findOneById(
      data.recruitment_period_id,
    );
    if (!recruitmentPeriod) {
      return throwError(
        this.i18n.t('index._not_found', {
          args: { o: 'recruitment_period' },
        }),
      );
    }
    return await this.citizenImportService.importAnalyze(
      {
        name: file.originalname,
        mime_type: file.mimetype,
        size: file.size,
        path: tempFilePath,
      },
      data,
    );
  }

  @Post('import/commit')
  @CheckPermission(PERMISSIONS.citizen_import.import)
  async importCommit(
    @Body() data: CitizenImportCommitDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.citizenImportService.importCommit(data, user);
  }

  @Get()
  @CheckPermission(PERMISSIONS.citizen_import.list)
  async list(@Query() data: CitizenImportListDto) {
    const result = await this.citizenImportService.list(data);
    return {
      ...result,
      page: data.page,
      limit: data.limit,
    };
  }

  @Get(':id/detail')
  @CheckPermission(PERMISSIONS.citizen_import.detail)
  async detail(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    const item = await this.citizenImportService.detail(id);
    return item;
  }

  @Delete()
  @CheckPermission(PERMISSIONS.citizen_import.delete)
  async delete(@Body() data: BaseDeleteDto, @CurrentUser() user: UserEntity) {
    await this.citizenImportService.delete(data.ids, user);
  }
}
