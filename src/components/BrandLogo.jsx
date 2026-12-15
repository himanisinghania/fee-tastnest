import React from 'react'

const BrandLogo = ({ light = false, size = 28 }) => {
  let fill = light ? '#facc15' : '#27272a'
  let stroke = light ? '#27272a' : '#facc15'

  return (
    <span className='brand-mark' aria-hidden='true'>
      <svg width={size} height={size} viewBox='0 0 28 28' fill='none'>
        <rect x='0' y='0' width='28' height='28' rx='6' fill={fill} />
        <rect x='5.5' y='6' width='4.2' height='16' rx='1.5' fill={stroke} />
        <rect x='11.9' y='6' width='4.2' height='11.5' rx='1.5' fill={stroke} opacity='0.88' />
        <rect x='18.3' y='6' width='4.2' height='13.5' rx='1.5' fill={stroke} opacity='0.72' />
      </svg>
    </span>
  )
}

export default BrandLogo
