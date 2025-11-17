import ExcelJS from 'exceljs';

// $("#existingExcelFile").on('change',function(){
//   var fileName = $("#existingExcelFile").val();
//   $(".upload-name").val(fileName);
// });
$('#chooseFile0').on('change', function () {
  var fileName = $('#chooseFile0').val();
  $('.upload-name1').val(fileName);
});
$('#chooseFile1').on('change', function () {
  var fileName = $('#chooseFile1').val();
  $('.upload-name2').val(fileName);
});
$('#chooseFile2').on('change', function () {
  var fileName = $('#chooseFile2').val();
  $('.upload-name3').val(fileName);
});

document.getElementById('sendreport').addEventListener('click', async (event) => {
  event.preventDefault(); // 기본 버튼 동작 막기

  // 사진 파일 입력 받기
  const files = [
    document.getElementById('chooseFile0').files[0],
    document.getElementById('chooseFile1').files[0],
    document.getElementById('chooseFile2').files[0],
  ];

  // 사진 파일이 최소 1개는 선택되었는지 확인
  if (files.every(file => !file)) {
    alert('최소 1장 이상의 사진은 선택하여야 합니다.');
    return;
  }

  try {
    // 기본 엑셀 양식 파일 로드
    const defaultExcelUrl = '/현장조사보고서.xlsx'; // 서버에 저장된 엑셀 파일 경로
    const response = await fetch(defaultExcelUrl);
    if (!response.ok) throw new Error('엑셀 양식을 불러오는 데 실패했습니다.');

    const arrayBuffer = await response.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);

    const sheet = workbook.getWorksheet(1); // 첫 번째 워크시트 사용

    const actionDetails = document.getElementById('aplexp1').value;
    const selectedStatus = document.querySelector('select[name="pro_cde1"]').value;
    const investselected = document.querySelector('select[name="apy_cde1"]').value;
    const testDetails = document.getElementById('aplexp2').value;
    const datepicks = document.getElementById('datepick').value;
    const detailadress = document.getElementById('detailadress').value;
    const roadadress = document.getElementById('roadadr').value;
    const jibunadress = document.getElementById('jibunadr').value;
    const investnam = document.getElementById('invest_nam').value;
    const singonam = document.getElementById('singo_nam').value;
    const telnumber = document.getElementById('tel_num').value;

    // Populate the Excel file with data
    sheet.getCell('E12').value = actionDetails; // Action details
    sheet.getCell('E11').value = selectedStatus; // Selected status
    sheet.getCell('E36').value = testDetails; // Test details
    sheet.getCell('E3').value = datepicks; // Date
    sheet.getCell('E4').value = investselected; // Investigation type
    sheet.getCell('E18').value = detailadress; // Detailed address
    sheet.getCell('E16').value = roadadress; // Road address
    sheet.getCell('E17').value = jibunadress; // Jibun address
    sheet.getCell('O3').value = investnam; // Investigator name
    sheet.getCell('E5').value = singonam; // Reporter name
    sheet.getCell('M5').value = telnumber; // Telephone number

    // 파일을 Base64로 변환하는 함수
    const fileToBase64 = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
    };

    // 선택된 사진을 엑셀에 추가
    const imageIds = [];
    for (let i = 0; i < files.length; i++) {
      if (files[i]) {
        const base64Data = await fileToBase64(files[i]);
        const base64String = base64Data.split(',')[1]; // "data:image/..." 접두어 제거
        const imageId = workbook.addImage({
          base64: base64String,
          extension: 'png', // 파일 유형에 따라 조정 가능
        });

        imageIds.push({ imageId, index: i });
      }
    }

    // 🔹 사진을 추가할 셀 주소 정의
    const cellAddresses = ['B19', 'B28', 'J28'];

    for (const { imageId, index } of imageIds) {
      const cell = sheet.getCell(cellAddresses[index]);

      if (cellAddresses[index] === 'B19') {
        // A19: 너비 19.05cm, 높이 6.14cm
        sheet.addImage(imageId, {
          tl: { col: cell.col - 0.9, row: cell.row - 1 },
          br: { col: cell.col + 15, row: cell.row + 8 - 1 },
        });
      } else {
        // A28, I28: 너비 9.53cm, 높이 6.14cm
        sheet.addImage(imageId, {
          tl: { col: cell.col - 0.9, row: cell.row - 1 },
          br: { col: cell.col + 7, row: cell.row + 8 - 1 },
        });
      }
    }


    // 수정된 엑셀 파일 다운로드
    const blob = await workbook.xlsx.writeBuffer();
    const downloadLink = document.createElement('a');
    downloadLink.href = URL.createObjectURL(new Blob([blob], { type: 'application/octet-stream' }));
    downloadLink.download = `${datepicks}_${investnam}.xlsx`; // 다운로드 파일 이름
    downloadLink.click();
  } catch (error) {
    console.error('엑셀 파일 생성 중 오류 발생:', error);
    alert('엑셀 파일 생성 중 오류가 발생했습니다. 관리자에게 문의하세요.');
  }
});
