import React from 'react'

interface BrandLogoProps {
  className?: string
  imgClassName?: string
}

/** Displays the transparent CivicProof PNG logo without any background box. */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  imgClassName = 'h-11',
}) => {
  return (
    <span className={`inline-flex items-center ${className}`.trim()}>
      <img
        src="/logo.png"
        alt="CivicProof"
        className={`${imgClassName} w-auto object-contain select-none dark:[filter:drop-shadow(0_0_1.5px_rgba(237,241,232,0.9))_brightness(1.25)]`.trim()}
      />
    </span>
  )
}

export default BrandLogo
