# Excel Import Namespace Prefix Compatibility

Some XLSX files can use namespace-prefixed SpreadsheetML tags, such as `<x:workbook>`, `<x:worksheet>`, and `<x:sheet>`.

Current behavior:

- `src/common/excel-helper.ts` first reads files with ExcelJS normally.
- If ExcelJS fails with the known missing `sheets` parser error, the helper reloads the XLSX zip in memory, strips XML namespace prefixes from XML element names, and then loads the normalized buffer with ExcelJS.
- This fallback supports files such as `Import_DuLieu_NVQS_PhucTra_18_27_Template_v1.5.xlsx` without requiring users to re-save the workbook manually.

This fallback only changes the temporary in-memory workbook used for parsing import rows; it does not modify the uploaded file saved in `uploads/temp`.
