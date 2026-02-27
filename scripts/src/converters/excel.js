const BaseConverter = require('./base');
const fs = require('fs-extra');
const XLSX = require('xlsx');

class ExcelConverter extends BaseConverter {
  constructor() {
    super(['xlsx', 'xls', 'csv']);
  }

  async convert(filePath, options = {}) {
    try {
      const workbook = XLSX.readFile(filePath);
      const sheetNames = workbook.SheetNames;

      let html = '';
      if (sheetNames.length === 1) {
        // 单个工作表直接转换
        html = this.convertSheet(workbook.Sheets[sheetNames[0]], sheetNames[0]);
      } else {
        // 多个工作表，添加导航和标签页
        html = this.convertMultipleSheets(workbook, sheetNames);
      }

      const title = options.title || `Excel Document - ${sheetNames.join(', ')}`;
      const wrappedHtml = this.wrapWithTemplate(html, {
        ...options,
        title,
        style: 'github excel'
      });

      const outputPath = this.generateOutputPath(filePath);
      await this.saveResult(wrappedHtml, outputPath);

      return {
        success: true,
        outputPath,
        originalFile: filePath,
        title,
        type: 'excel',
        sheets: sheetNames,
        size: wrappedHtml.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        originalFile: filePath
      };
    }
  }

  convertSheet(worksheet, sheetName) {
    const htmlTable = XLSX.utils.sheet_to_html(worksheet, {
      id: `sheet-${sheetName}`,
      editable: false
    });

    // 改进表格样式
    return `
      <div class="sheet-container">
        <h2 class="sheet-title">${sheetName}</h2>
        <div class="table-wrapper">
          ${htmlTable}
        </div>
      </div>
    `;
  }

  convertMultipleSheets(workbook, sheetNames) {
    let html = '<div class="excel-container">';

    // 添加导航标签
    html += '<div class="sheet-tabs">';
    sheetNames.forEach((name, index) => {
      const isActive = index === 0 ? ' active' : '';
      html += `<button class="sheet-tab${isActive}" onclick="showSheet('${name}')">${name}</button>`;
    });
    html += '</div>';

    // 添加工作表内容
    sheetNames.forEach((name, index) => {
      const isActive = index === 0 ? '' : ' style="display: none;"';
      html += `<div id="sheet-${name}" class="sheet-content"${isActive}>`;
      html += this.convertSheet(workbook.Sheets[name], name);
      html += '</div>';
    });

    // 添加JavaScript用于切换标签页
    html += `
      <script>
        function showSheet(sheetName) {
          // 隐藏所有工作表
          document.querySelectorAll('.sheet-content').forEach(sheet => {
            sheet.style.display = 'none';
          });

          // 显示选中的工作表
          document.getElementById('sheet-' + sheetName).style.display = 'block';

          // 更新标签状态
          document.querySelectorAll('.sheet-tab').forEach(tab => {
            tab.classList.remove('active');
          });
          event.target.classList.add('active');
        }
      </script>
    `;

    html += '</div>';
    return html;
  }
}

module.exports = ExcelConverter;