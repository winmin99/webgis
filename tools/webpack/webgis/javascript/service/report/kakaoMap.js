/* eslint-disable no-undef */
import { getDefaultCenter, onClickMapTypeButton, onTilesLoaded, onWindowResize } from '../../maps/kakao/util';
import { latLngToAddress } from '../../maps/kakao/geoCoder';

const mapOptions = {
  center: getDefaultCenter(),
  level: 3,
  draggable: true,
  disableDoubleClick: true,
  disableDoubleClickZoom: true,
  scrollwheel: true,
  tileAnimation: false,
};

const mapContainer = document.getElementById('report_map');

const map = new kakao.maps.Map(mapContainer, mapOptions);

// const buttons = [
//   { id: 'up', label: '상', x: 0, y: 0.0005 },
//   // { id: 'upright', label: '상우', x: 0.0005, y: 0.0005 },
//   { id: 'down', label: '하', x: 0, y: -0.0005 },
//   // { id: 'rightdown', label: '우하', x: 0.0005, y: -0.0005 },
//   { id: 'left', label: '좌', x: -0.0005, y: 0 },
//   // { id: 'upleft', label: '상좌', x: -0.0005, y: 0.0005 },
//   { id: 'right', label: '우', x: 0.0005, y: 0 },
//   // { id: 'leftdown', label: '좌하', x: -0.0005, y: 0.0005 }
// ];
//
// buttons.forEach(button => {
//   const btn = document.createElement('button');
//   btn.id = button.id;
//   btn.className = 'arrow-button';
//   btn.textContent = button.label;
//   btn.style.position = 'absolute';
//   mapContainer.appendChild(btn);
//
//   btn.addEventListener('click', () => {
//     const currentCenter = map.getCenter();
//     const newCenter = new kakao.maps.LatLng(
//       currentCenter.getLat() + button.y,
//       currentCenter.getLng() + button.x
//     );
//     map.setCenter(newCenter);
//   });
// });

const mapTypeControl = new kakao.maps.MapTypeControl();
map.addControl(mapTypeControl, kakao.maps.ControlPosition.TOPLEFT);
const zoomControl = new kakao.maps.ZoomControl();
map.addControl(zoomControl, kakao.maps.ControlPosition.TOPRIGHT);
map.setMinLevel(1);
map.setMaxLevel(9);

const marker = new kakao.maps.Marker({
  map: map,
  position: map.getCenter(),
});
marker.setVisible(false);

kakao.maps.event.addListener(map, 'tilesloaded', onTilesLoaded.bind(map));

const mapTypeButton = document.getElementById('btn-map-hybrid');
mapTypeButton.addEventListener('mousedown', onClickMapTypeButton.bind({ map, mapContainer }));

kakao.maps.event.addListener(map, 'click', onKakaoMapClick);

document.getElementById('kt_quick_search_inline')
  .addEventListener('click', onClickQuickSearchInline, false);

window.addEventListener('resize', onWindowResize.bind(map), { passive: true });

function onKakaoMapClick(event) {
  onChangeLocation(event.latLng);
}

function onClickQuickSearchInline(event) {
  event.preventDefault();
  let targetEl = event.target;
  if (targetEl?.className.includes('quick-search-result-address')) {
    const latLngArray = targetEl.nextElementSibling.textContent.split(',');
    const latLng = new kakao.maps.LatLng(latLngArray[1], latLngArray[0]);
    map.setCenter(latLng);
    map.setLevel(2, { animate: true });
    onChangeLocation(latLng);
  }
}

function onChangeLocation(latLng) {
  marker.setPosition(latLng);
  marker.setVisible(true);
  latLngToAddress(latLng).then(function (response) {
    let address = response['address'];
    let road = address['road_address'];
    let jibun = address['address'];
    $('#report_register_form input[name="apm_adr_roads"]')
      .val(road !== null ? road['address_name'] : ' ')
      .change();
    $('#report_register_form input[name="apm_adr_jibuns"]')
      .val(jibun !== '' ? jibun['address_name'] : ' ')
      .change();

    $('#report_register_form input[name="apl_hjds"]')
      .val('');

    $('#report_register_form input[name="apl_adrs"]')
      .val(jibun['main_address_no'] + (jibun['sub_address_no'] === '' ? '' : '-' + jibun['sub_address_no']));

    $('#report_register_form input[name="xs"]')
      .val(latLng.getLng());

    $('#report_register_form input[name="ys"]')
      .val(latLng.getLat());
  });
}

new ResizeObserver(function () {
  document.getElementById('report_map').style.height = card_register.offsetHeight;
}).observe(card_register);
