/* eslint-disable no-undef */
import { formatSchedule } from '../../../service/format/register';
import KTLayoutQuickSearchInline from '@webgis/javascript/maps/components/search';

const ServiceRegister = function () {

  let validation;
  // Form elements
  let _card;
  let _form;
  let _submit;
  let _overlay;
  let _form_rcv_num;
  let _form_rcv_ymd;
  let _form_apm_tel;
  let _form_apl_cde;
  let _form_pip_dip;
  let _form_lep_cde;
  let _form_opr_nam;
  let _form_pro_cde;
  // Form values

  const _initValidation = function () {
    validation = FormValidation.formValidation(
      KTUtil.getById('service_register_form'),
      {
        fields: {
          'rcv_nam': { validators: { notEmpty: { message: '필수 입력' } } },
          'rcv_ymd': { validators: { notEmpty: { message: '필수 입력' } } },
          // 'apm_nam': { validators: { notEmpty: { message: '필수 입력' } } },
          // 'apm_tel': { validators: { notEmpty: { message: '필수 입력' } } },
          // 'apm_adr_road': { validators: { notEmpty: { message: '필수 입력' } } },
          'apm_adr_jibun': { validators: { notEmpty: { message: '필수 입력' } } },
          // 'pro_nam': { validators: { notEmpty: { message: '필수 입력' } } },
          'apy_cde': { validators: { notEmpty: { message: '필수 입력' } } },
          'pro_cde': { validators: { notEmpty: { message: '필수 입력' } } },
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap: new FormValidation.plugins.Bootstrap(),
        },
      },
    ).on('plugins.message.displayed', function (event) {
      event.messageElement.style.display = 'none';
    }).on('core.field.valid', function (field) {
      if (field === 'apy_cde') {
        _form_apl_cde.parent().removeClass('is-invalid').addClass('is-valid');
      }
      if (field === 'pro_cde') {
        _form_pro_cde.parent().removeClass('is-invalid').addClass('is-valid');
      }
    }).on('core.field.invalid', function (field) {
      if (field === 'apy_cde') {
        _form_apl_cde.parent().removeClass('is-valid').addClass('is-invalid');
      }
      if (field === 'pro_cde') {
        _form_pro_cde.parent().removeClass('is-valid').addClass('is-invalid');
      }
    });

    _form_rcv_ymd.on('change.datetimepicker', function () {
      validation.revalidateField('rcv_ymd');
    });

    // _form_apm_tel.on('change', _revalidateField);
    // _form.find('input[name="apm_adr_road"]').on('change', _revalidateField);
    // _form.find('input[name="apm_adr_jibun"]').on('change', _revalidateField);
  };

  const _revalidateField = function (event) {
    validation.revalidateField(event.target.name);
  };

  const _initForm = function () {
    // Automatically adjust textarea height
    autosize(_form.find('textarea[name="apl_exp"]'));

    _form_rcv_ymd.datetimepicker({
      /**
       * @link https://tempusdominus.github.io/bootstrap-4/Options/#locale
       * */
      locale: window.moment.locale('ko'),
      format: 'YYYY/MM/DD HH:mm',
      defaultDate: new Date(), // 초기값을 오늘 날짜로 설정
      buttons: {
        showToday: true,
      },
    });

    // ✅ 함수: 날짜 입력이 비었으면 오늘 날짜로 자동 설정
    const setTodayIfEmpty = () => {
      const now = moment().format('YYYY/MM/DD HH:mm');

      if (!_form_rcv_ymd.val() || _form_rcv_ymd.datetimepicker('date') === null) {
        _form_rcv_ymd.val(now);
        _form_rcv_ymd.datetimepicker('date', now);
      }
    };

// ✅ 폼이 리셋될 때뿐 아니라, 등록(제출) 후에도 날짜가 비어있으면 자동 설정
    $(_form).on('reset', function () {
      validation.resetForm();
      _resetSelectpicker();

      let _id = _form_rcv_num.val();
      setTimeout(() => {
        _form_rcv_num.val(_id);
        setTodayIfEmpty(); // ✅ reset 후 날짜 자동 설정
      }, 250);
    });

    _form_apm_tel.inputmask('99[9]-999[9]-9999', {
      oncomplete: function (event) {
        $(event.target).change();
      },
    });

    _form_apl_cde.on('change', function (event) {
      if (event.target.value === '누수 접수') {
        _form_pip_dip.parents().eq(1).css('display', 'block');
        _form_lep_cde.parents().eq(1).css('display', 'block');
      } else if (event.target.value === '앵글밸브 고장') {
        _form_pip_dip.parents().eq(1).css('display', 'block');
        _form_lep_cde.parents().eq(1).css('display', 'none');
      } else {
        _form_pip_dip.parents().eq(1).css('display', 'none');
        _form_pip_dip.parents().eq(1).css('display', 'none');
        _form_lep_cde.parents().eq(1).css('display', 'none');
        _form_pip_dip.val('default').selectpicker('refresh');
        _form_lep_cde.val('default').selectpicker('refresh');
      }
    });

    $.ajax({
      url: `${window.location.origin}/service/register/schedule`,
      headers: {
        'CSRF-Token': $('meta[name=\'csrf-token\']').attr('content'),
      },
      dataType: 'json',
      success: function (res) {
        formatSchedule(res).then(function (result) {
          _form_opr_nam.find('option:not([value="default"])').remove();
          _form_opr_nam.append(result).selectpicker('refresh');
        });
      },
    });

    $(_form).on('reset', function () {
      // On form reset, remove all validation status as well
      validation.resetForm();
      // Remove all validation status on boostrap-select dropdown
      _resetSelectpicker();
      // Save the id and re-fill it after the form resets
      let _id = _form_rcv_num.val();
      setTimeout(() => {
        _form_rcv_num.val(_id);
        setTodayIfEmpty();
      }, 250);
    });
  };

  const _handleForm = function () {
    // ✅ 기존 click 이벤트 제거 – 중복 방지 핵심 코드
    $(_submit).off('click');

    $(_submit).on('click', function (event) {
      event.preventDefault();

      validation.validate().then(function (status) {
        if (status === 'Valid') {
          _toggleBlockOverlay(true);

          _form.ajaxSubmit({
            url: `${window.location.origin}/service/register`,
            method: 'POST',
            headers: {
              'CSRF-Token': $('meta[name=\'csrf-token\']').attr('content'),
            },
            success: function (response, status, xhr, $form) {
              // 사용자 입력 데이터 가져오기
              const fields = ['rcv_ymd','apm_adr_road', 'apm_adr_jibun', 'apm_tel', 'apy_cde', 'apl_exp'];
              const data = Object.fromEntries(fields.map(name => [name, _form.find(`[name="${name}"]`).val() || '']));

              // 등록 성공 직후에 추가 AJAX 요청
              $.ajax({
                url: '/latest', // 👉 이건 SELECT MAX(번호) FROM wtt_wser_ma 를 하는 라우터
                type: 'GET',
                dataType: 'json',
                success: function (res) {
                  const latnum = res?.rcv_num || '(알수 없음)';
                  // 여기에 SweetAlert 띄우기 로직 추가
                  // 복사할 텍스트 구성
                  const reportText = `🧾 접수번호: ${latnum}\n ${data.rcv_ymd}\n ${data.apm_adr_road}\n ${data.apm_adr_jibun}\n ${data.apm_tel}\n ${data.apy_cde}\n ${data.apl_exp}`;

                  // SweetAlert2 모달 창 표시
                  Swal.fire({
                    title: '민원 접수 완료',
                    html: `<pre id="swal-report-text" style="text-align:left; font-size: 18px; font-weight: bolder; white-space:pre-wrap;">${reportText}</pre>`,
                    icon: 'success',
                    showCancelButton: true,
                    confirmButtonText: '복사하기',
                    cancelButtonText: '닫기',
                  }).then((result) => {
                    if (result.isConfirmed) {
                      copyToClipboard(reportText);
                    }
                  });
                  setTimeout(function () {
                    _form.resetForm();
                    _resetSelectpicker();
                    _toggleBlockOverlay(false);
                    $.notify({
                      message: '민원이 등록되었습니다',
                    }, { type: 'success' });
                  }, 2000);
                },
                error: function () {
                  console.log('접수번호 조회 실패');
                }
              });
            },
            error: function (response, status, xhr, $form) {
              $.notify({
                // message: '민원을 등록하지 못하였습니다',
                message: xhr,
              }, { type: 'danger' });
              _toggleBlockOverlay(false);
            },
          },
          null,
          'json',
          null,
          );
        } else {
          KTUtil.scrollTop();
          $.notify({
            message: `필수 정보를 먼저 입력해주세요`,
          }, { type: 'danger' });
        }
      });
    });
  };

  // 🔹 복사 기능을 별도 함수로 분리 (HTTPS & HTTP 모두 지원)
  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      // 최신 브라우저용 (HTTPS 환경에서만 작동)
      navigator.clipboard.writeText(text).then(() => {
        Swal.fire('복사 완료!', '클립보드에 복사되었습니다.', 'success');
      }).catch(err => {
        console.error('복사 실패:', err);
        fallbackCopy(text);
      });
    } else {
      // HTTP 환경에서도 동작하는 대체 방법
      fallbackCopy(text);
    }
  }

  // 🔹 `document.execCommand('copy')`를 활용한 대체 복사 방법
  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'absolute';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);

    Swal.fire('복사 완료!', '클립보드에 복사되었습니다.', 'success');
  }

  const _toggleBlockOverlay = function (boolean) {
    if (boolean) {
      _card.addClass('overlay overlay-block');
      _overlay.css('display', 'flex');
    } else {
      _card.removeClass('overlay overlay-block');
      _overlay.css('display', 'none');
    }
  };

  const _resetSelectpicker = function () {
    [_form_apl_cde, _form_lep_cde, _form_pip_dip, _form_opr_nam, _form_pro_cde].forEach(element => {
      element.val('default').selectpicker('refresh');
    });
    // For bootstrap-select, "is-(in)valid" class must be added/removed manually to update validation status
    _form_apl_cde.parent().removeClass('is-valid is-invalid');
    _form_pro_cde.parent().removeClass('is-valid is-invalid');
  };

  // Public functions
  return {
    init: function () {
      _card = $('#card_register');
      _form = _card.find('form');
      _submit = _form.find('button[type="submit"]');
      _overlay = _card.find('.overlay-layer');

      _form_rcv_num = _form.find('input[name="rcv_num"]');
      _form_rcv_ymd = _form.find('input[name="rcv_ymd"]').parent('.date');
      _form_apm_tel = _form.find('input[name="apm_tel"]');
      _form_apl_cde = _form.find('select[name="apy_cde"]');
      _form_pip_dip = _form.find('select[name="pip_dip"]');
      _form_lep_cde = _form.find('select[name="lep_cde"]');
      _form_opr_nam = _form.find('select[name="opr_nam"]');
      _form_pro_cde = _form.find('select[name="pro_cde"]');

      $('form input').on('keypress', function (e) {
        return e.which !== 13;
      });

      _initValidation();
      _initForm();
      _handleForm();
      KTLayoutQuickSearchInline()
    },
  };
}

export default ServiceRegister
