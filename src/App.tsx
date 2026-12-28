import { useState } from 'react';
import type { FormEvent } from 'react';
import Combobox from '@/components/Combobox';
import { PROVINCES, getCitiesOf, getCountiesOf, getTownsOf } from '@/data/chinaRegions';

// 2A开发验证开关：设为 true 显示导出按钮；进入2B后删除此开关和导出按钮。
const SHOW_EXPORT_BUTTON = false;

type Gender = '男' | '女' | '其他/不愿透露';

interface FormData {
  name: string;
  gender: Gender | '';
  birthYear: string;
  birthMonth: string;
  birthDay: string;
  birthHour: string;
  birthMinute: string;
  province: string;
  city: string;
  county: string;
  town: string;
}

const EMPTY_FORM: FormData = {
  name: '',
  gender: '',
  birthYear: '',
  birthMonth: '',
  birthDay: '',
  birthHour: '',
  birthMinute: '',
  province: '',
  city: '',
  county: '',
  town: '',
};

interface FormErrors {
  name?: string;
  gender?: string;
  birthDate?: string;
  birthTime?: string;
  province?: string;
  city?: string;
  county?: string;
  town?: string;
}

interface SubmittedData {
  name: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
}

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function pad2(value: string): string {
  return value.padStart(2, '0');
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function validate(form: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!form.name.trim()) {
    errors.name = '请填写姓名';
  }
  if (!form.gender) {
    errors.gender = '请选择性别';
  }

  const { birthYear: y, birthMonth: m, birthDay: d } = form;
  if (!y || !m || !d) {
    errors.birthDate = '请填写完整的出生日期（年、月、日）';
  } else {
    const year = Number(y);
    const month = Number(m);
    const day = Number(d);
    const date = new Date(year, month - 1, day);
    const isRealDate =
      month >= 1 && month <= 12 && day >= 1 && day <= 31 &&
      date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
    if (!isRealDate) {
      errors.birthDate = '请填写正确的出生日期';
    } else {
      const birthDate = `${y}-${pad2(m)}-${pad2(d)}`;
      if (birthDate > getTodayStr()) {
        errors.birthDate = '出生日期不能晚于今天';
      }
    }
  }

  const { birthHour: h, birthMinute: min } = form;
  if (!h || !min) {
    errors.birthTime = '请填写完整的出生时间（时、分）';
  } else {
    const hour = Number(h);
    const minute = Number(min);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      errors.birthTime = '请填写正确的出生时间（0-23时，0-59分）';
    }
  }

  if (!form.province) {
    errors.province = '请选择省份';
  }
  if (!form.city) {
    errors.city = '请选择城市';
  } else if (form.province && !getCitiesOf(form.province).includes(form.city)) {
    errors.city = '所选城市不在该省份内，请从列表中选择';
  }
  if (!form.province || !form.city) {
    if (!form.county) errors.county = '请先选择省份和城市';
  } else if (!form.county) {
    errors.county = '请选择区/县';
  } else if (!getCountiesOf(form.province, form.city).includes(form.county)) {
    errors.county = '所选区/县不在该城市内，请从列表中选择';
  }
  if (!form.province || !form.city || !form.county) {
    if (!form.town) errors.town = '请先选择省份、城市和区/县';
  } else if (!form.town) {
    errors.town = '请选择乡镇/街道';
  } else if (!getTownsOf(form.province, form.city, form.county).includes(form.town)) {
    errors.town = '所选乡镇/街道不在该区/县内，请从列表中选择';
  }
  return errors;
}

export default function App() {
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState<SubmittedData | null>(null);
  const [exportFallbackJson, setExportFallbackJson] = useState<string | null>(null);

  const updateField = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleNumericChange =
    (field: 'birthYear' | 'birthMonth' | 'birthDay' | 'birthHour' | 'birthMinute', maxLength: number) =>
    (value: string) => {
      updateField(field, digitsOnly(value).slice(0, maxLength));
    };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    const formData = {
      name: form.name.trim(),
      gender: form.gender,
      birthDate: `${form.birthYear}-${pad2(form.birthMonth)}-${pad2(form.birthDay)}`,
      birthTime: `${pad2(form.birthHour)}:${pad2(form.birthMinute)}`,
      birthPlace: `${form.province}${form.city}${form.county}${form.town}`,
    };
    setSubmitted(formData);
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitted(null);
    setExportFallbackJson(null);
  };

  const handleExport = () => {
    if (!submitted) return;
    const data = {
      name: submitted.name || '',
      gender: submitted.gender || '',
      birthDate: submitted.birthDate,
      birthTime: submitted.birthTime,
      birthPlace: {
        province: form.province || '',
        city: form.city || '',
        district: form.county || '',
        town: form.town || '',
      },
      birthPlaceText: [form.province, form.city, form.county, form.town]
        .filter(Boolean)
        .join(' '),
    };
    const json = JSON.stringify(data, null, 2);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      a.href = url;
      a.download = `vedic-birth-data-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(
        now.getDate()
      )}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setExportFallbackJson(json);
    }
  };

  const inputClass = (hasError: boolean) =>
    `w-full rounded-lg border px-3 py-2.5 text-base text-gray-900 outline-none transition-colors focus:ring-2 ${
      hasError
        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
        : 'border-gray-300 focus:border-teal-600 focus:ring-teal-100'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
            印度占星出生信息收集（第一阶段）
          </h1>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                姓名 <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                value={form.name}
                placeholder="请输入姓名"
                onChange={(e) => updateField('name', e.target.value)}
                className={inputClass(!!errors.name)}
              />
              {errors.name && (
                <p className="mt-1.5 text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="gender" className="mb-1.5 block text-sm font-medium">
                性别 <span className="text-red-500">*</span>
              </label>
              <select
                id="gender"
                value={form.gender}
                onChange={(e) => updateField('gender', e.target.value)}
                className={inputClass(!!errors.gender)}
              >
                <option value="">请选择</option>
                <option value="男">男</option>
                <option value="女">女</option>
                <option value="其他/不愿透露">其他/不愿透露</option>
              </select>
              {errors.gender && (
                <p className="mt-1.5 text-sm text-red-600">{errors.gender}</p>
              )}
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium">
                出生日期 <span className="text-red-500">*</span>
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="birthYear" className="sr-only">出生年份</label>
                  <input
                    id="birthYear"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={form.birthYear}
                    onChange={(e) => handleNumericChange('birthYear', 4)(e.target.value)}
                    placeholder="1990"
                    className={inputClass(!!errors.birthDate)}
                  />
                  <span className="mt-1 block text-center text-xs text-gray-500">年</span>
                </div>
                <div>
                  <label htmlFor="birthMonth" className="sr-only">出生月份</label>
                  <input
                    id="birthMonth"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={form.birthMonth}
                    onChange={(e) => handleNumericChange('birthMonth', 2)(e.target.value)}
                    placeholder="1"
                    className={inputClass(!!errors.birthDate)}
                  />
                  <span className="mt-1 block text-center text-xs text-gray-500">月</span>
                </div>
                <div>
                  <label htmlFor="birthDay" className="sr-only">出生日</label>
                  <input
                    id="birthDay"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={form.birthDay}
                    onChange={(e) => handleNumericChange('birthDay', 2)(e.target.value)}
                    placeholder="1"
                    className={inputClass(!!errors.birthDate)}
                  />
                  <span className="mt-1 block text-center text-xs text-gray-500">日</span>
                </div>
              </div>
              {errors.birthDate && (
                <p className="mt-1.5 text-sm text-red-600">{errors.birthDate}</p>
              )}
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium">
                出生时间 <span className="text-red-500">*</span>
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="birthHour" className="sr-only">出生小时</label>
                  <input
                    id="birthHour"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={form.birthHour}
                    onChange={(e) => handleNumericChange('birthHour', 2)(e.target.value)}
                    placeholder="8"
                    className={inputClass(!!errors.birthTime)}
                  />
                  <span className="mt-1 block text-center text-xs text-gray-500">时</span>
                </div>
                <div>
                  <label htmlFor="birthMinute" className="sr-only">出生分钟</label>
                  <input
                    id="birthMinute"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={form.birthMinute}
                    onChange={(e) => handleNumericChange('birthMinute', 2)(e.target.value)}
                    placeholder="30"
                    className={inputClass(!!errors.birthTime)}
                  />
                  <span className="mt-1 block text-center text-xs text-gray-500">分</span>
                </div>
              </div>
              {errors.birthTime && (
                <p className="mt-1.5 text-sm text-red-600">{errors.birthTime}</p>
              )}
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium">
                出生地 <span className="text-red-500">*</span>
              </span>
              <div className="space-y-3">
                <div>
                  <Combobox
                    label="省份"
                    value={form.province}
                    options={PROVINCES}
                    placeholder="输入或选择省份"
                    hasError={!!errors.province}
                    onChange={(value) => {
                      if (value === form.province) return;
                      setForm((prev) => ({ ...prev, province: value, city: '', county: '', town: '' }));
                      setErrors((prev) => ({ ...prev, province: undefined, city: undefined, county: undefined, town: undefined }));
                    }}
                    onSelect={(value) => {
                      setForm((prev) => ({ ...prev, province: value, city: '', county: '', town: '' }));
                      setErrors((prev) => ({ ...prev, province: undefined, city: undefined, county: undefined, town: undefined }));
                    }}
                  />
                  {errors.province && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.province}</p>
                  )}
                </div>
                <div>
                  <Combobox
                    label="城市"
                    value={form.city}
                    options={form.province ? getCitiesOf(form.province) : []}
                    placeholder={form.province ? '输入或选择城市' : '请先选择省份'}
                    disabled={!form.province}
                    hasError={!!errors.city}
                    emptyHint="该省份下没有匹配的城市，请从列表中选择"
                    onChange={(value) => {
                      if (value === form.city) return;
                      setForm((prev) => ({ ...prev, city: value, county: '', town: '' }));
                      setErrors((prev) => ({ ...prev, city: undefined, county: undefined, town: undefined }));
                    }}
                    onSelect={(value) => {
                      setForm((prev) => ({ ...prev, city: value, county: '', town: '' }));
                      setErrors((prev) => ({ ...prev, city: undefined, county: undefined, town: undefined }));
                    }}
                  />
                  {errors.city && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.city}</p>
                  )}
                </div>
                <div>
                  <Combobox
                    label="区/县"
                    value={form.county}
                    options={form.province && form.city ? getCountiesOf(form.province, form.city) : []}
                    placeholder={form.city ? '输入或选择区/县' : '请先选择城市'}
                    disabled={!form.province || !form.city}
                    hasError={!!errors.county}
                    emptyHint="该城市下没有匹配的区/县，请从列表中选择"
                    onChange={(value) => {
                      if (value === form.county) return;
                      setForm((prev) => ({ ...prev, county: value, town: '' }));
                      setErrors((prev) => ({ ...prev, county: undefined, town: undefined }));
                    }}
                    onSelect={(value) => {
                      setForm((prev) => ({ ...prev, county: value, town: '' }));
                      setErrors((prev) => ({ ...prev, county: undefined, town: undefined }));
                    }}
                  />
                  {errors.county && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.county}</p>
                  )}
                </div>
                <div>
                  <Combobox
                    label="乡镇/街道"
                    value={form.town}
                    options={form.province && form.city && form.county ? getTownsOf(form.province, form.city, form.county) : []}
                    placeholder={form.county ? '输入或选择乡镇/街道' : '请先选择区/县'}
                    disabled={!form.province || !form.city || !form.county}
                    hasError={!!errors.town}
                    emptyHint="该区/县下没有匹配的乡镇/街道，请从列表中选择"
                    onChange={(value) => updateField('town', value)}
                    onSelect={(value) => updateField('town', value)}
                  />
                  {errors.town && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.town}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              className="w-full rounded-lg bg-teal-700 px-4 py-2.5 font-medium text-white transition-colors hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-200 sm:flex-1"
            >
              提交
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 sm:flex-1"
            >
              重置
            </button>
          </div>
        </form>

        {submitted && (
          <div className="mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-teal-900">提交结果</h2>
            <dl className="mt-4 space-y-2 text-sm sm:text-base">
              <div className="flex justify-between gap-4">
                <dt className="text-gray-600">姓名</dt>
                <dd className="text-right font-medium">{submitted.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-600">性别</dt>
                <dd className="text-right font-medium">{submitted.gender}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-600">出生日期</dt>
                <dd className="text-right font-medium">{submitted.birthDate}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-600">出生时间</dt>
                <dd className="text-right font-medium">{submitted.birthTime}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-600">出生地</dt>
                <dd className="text-right font-medium">{submitted.birthPlace}</dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-teal-200 pt-3 text-sm text-teal-800">
              第一阶段完成：表单数据已收集，尚未进行排盘。
            </p>
            {SHOW_EXPORT_BUTTON && (
              <button
                type="button"
                onClick={handleExport}
                className="mt-4 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
              >
                导出数据（开发用）
              </button>
            )}
          </div>
        )}

        {SHOW_EXPORT_BUTTON && exportFallbackJson && (
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
            <p className="text-sm font-medium text-gray-700">导出 JSON（下载未成功，请手动复制）</p>
            <textarea
              readOnly
              rows={12}
              value={exportFallbackJson}
              className="mt-2 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-xs text-gray-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(exportFallbackJson).catch(() => {});
              }}
              className="mt-3 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
            >
              复制 JSON
            </button>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-gray-400">
          当前为第一阶段原型，仅用于验证表单收集流程。
        </p>
      </div>
    </div>
  );
}
