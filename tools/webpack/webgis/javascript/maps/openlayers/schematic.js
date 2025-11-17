let modalContainer = null; // Declare a variable to store the modal container

function openModal() {
  if (modalContainer) {
    modalContainer.style.display = 'flex';
  }
}

function closeModal(event) {
  if (event.target === modalContainer || event.target.id === 'closeModal') {
    modalContainer.style.display = 'none';
  }
}

function onClickModifyOverlay() {
  // If modal already exists, remove it
  if (modalContainer) {
    modalContainer.remove(); // remove from DOM
    modalContainer = null;
  }

  // Create modal container
  modalContainer = document.createElement('div');
  modalContainer.className = 'modal-container';

  // Create modal content
  const modalContent = document.createElement('div');
  modalContent.className = 'modal-content';
  modalContent.innerHTML = `
    <div class="navbar-nav">
      <div class="nav-item text-nowrap" id="pdfmodal">
        <a href="pdfjs-4.0.189-dist/web/viewer.html?file=uiseong_schematic.pdf" target="_blank">크게보기</a>
        <br>
        <iframe src="pdfjs-4.0.189-dist/web/viewer.html?file=uiseong_schematic.pdf" style="width:100%; height:800px; border:1px solid black;"></iframe>
      </div>
    </div>
    <button id="closeModal">닫기</button>
  `;

  // Append content to container
  modalContainer.appendChild(modalContent);
  document.body.appendChild(modalContainer);

  // Style the modal
  modalContainer.style.display = 'flex';
  modalContainer.style.position = 'fixed';
  modalContainer.style.top = '85px';
  modalContainer.style.right = '0';
  modalContainer.style.width = '50%';
  modalContainer.style.height = '800px';
  modalContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
  modalContainer.style.justifyContent = 'center';
  modalContainer.style.alignItems = 'center';
  modalContainer.style.zIndex = '9999';

  modalContent.style.backgroundColor = '#fff';
  modalContent.style.padding = '10px';
  modalContent.style.borderRadius = '8px';
  modalContent.style.textAlign = 'center';

  // Attach close listeners
  modalContainer.addEventListener('click', closeModal);
  document.getElementById('closeModal').addEventListener('click', closeModal);
}

// 👇 DOMContentLoaded 이후 이벤트 바인딩
document.addEventListener('DOMContentLoaded', () => {
  const diagramButton = document.getElementById('diagram_modal');
  if (diagramButton) {
    diagramButton.addEventListener('click', onClickModifyOverlay);
  }
});
