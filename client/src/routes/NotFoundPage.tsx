import React from 'react'
import { useTranslation } from 'react-i18next'

export const NotFoundPage: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="bg-olive-50 p-6 rounded-full mb-6 text-olive-600 font-bold text-6xl">
        404
      </div>
      <h1 className="text-4xl font-bold text-gray-900 mb-4">{t('common.notFound')}</h1>
      <p className="text-xl text-gray-600 max-w-md mb-8">
        {t('common.notFound')}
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

export default NotFoundPage
