import React from 'react'
import { useTranslation } from 'react-i18next'

export const UnauthorizedPage: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="bg-red-50 p-6 rounded-full mb-6">
        <svg className="w-16 h-16 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m11 3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h1 className="text-4xl font-bold text-gray-900 mb-4">{t('common.unauthorized')}</h1>
      <p className="text-xl text-gray-600 max-w-md mb-8">
        {t('common.forbidden')}
      </p>
      <a
        href="/"
        className="bg-olive-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-olive-700 transition shadow-lg"
      >
        {t('common.home')}
      </a>
    </div>
  )
}

export default UnauthorizedPage
