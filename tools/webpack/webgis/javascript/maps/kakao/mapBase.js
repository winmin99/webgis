export async function fetchMinwonHistoryByAddress(address) {
  try {
    const res = await fetch(`/addressHistory?address=${encodeURIComponent(address)}`);
    const data = await res.json();

    const historyContainer = document.getElementById('minwon-history-list');
    historyContainer.innerHTML = ''; // 기존 내용 비우기

    if (!data.history || data.history.length === 0) {
      historyContainer.innerHTML = `
        <div class="w-100 text-start" style="font-size: 20px; color: #1c0152;">해당 주소로 등록된 민원 이력이 없습니다.</div>`;
      return;
    }

    data.history.forEach((item, index) => {
      const detailId = `history-detail-${index + 1}`; // 고유 ID 지정
      const formattedDate = new Date(item.일자).toLocaleString('ko-KR', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });

      const historyRow = `
        <div class="history-row border p-2 mb-1 d-flex flex-wrap align-items-center bg-light rounded">
          <div class="mr-3"><strong>접수번호:</strong> ${item.번호}</div>
          <div class="mr-3"><strong>일자:</strong> ${formattedDate}</div>          
          <div class="mr-3"><strong>주소:</strong> ${item.주소?.split(' / ')[0] || ''}</div>
          <div class="mr-3"><strong>접수내용:</strong> ${item.접수}</div>
                    
          <button class="btn btn-sm btn-outline-primary ml-auto" data-toggle="collapse" data-target="#${detailId}">
            상세
          </button>
        </div>
        <div class="collapse" id="${detailId}">
          <div class="border p-2 mb-2 rounded bg-white position-relative">
            <div class="d-flex flex-wrap">
                          
              <div class="mr-3 mb-1"><strong>접수자:</strong> ${item.접수자}</div>
              <div class="mr-3 mb-1 "><strong>연락처:</strong> ${item.연락처}</div>
              <div class="mr-3 mb-1"><strong>민원인:</strong> ${item.민원인}</div>
              <div class="mr-3 mb-1"><strong>대행업체:</strong> ${item.대행}</div>
              <div class="mr-3 mb-1"><strong>진행상태:</strong> ${item.진행}</div>
              <div class="mr-3 mb-1"><strong>민원상세:</strong> ${item.상세}${item.누수 ? ` ${item.누수}` : ''}${item.관경 ? ` (${item.관경}mm)` : ''}</div>
            </div>
            <button class="btn btn-sm btn-outline-secondary position-absolute" style="top: 2px; right: 8px;" data-toggle="collapse" data-target="#${detailId}">
              닫기
            </button>
          </div>
        </div>
      `;

      historyContainer.insertAdjacentHTML('beforeend', historyRow);
    });
  } catch (err) {
    console.error('민원 이력 가져오기 실패:', err);
  }
}
