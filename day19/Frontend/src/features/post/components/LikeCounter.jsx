import { Heart } from 'lucide-react'

export function LikeCounter({ isLiked, likesCount, onLikeToggle, disabled = false }) {
  return (
    <button className={`like-counter${isLiked ? ' is-liked' : ''}`} type="button" onClick={onLikeToggle} disabled={disabled} aria-pressed={isLiked}>
      <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
      <span>{likesCount}</span>
    </button>
  )
}
