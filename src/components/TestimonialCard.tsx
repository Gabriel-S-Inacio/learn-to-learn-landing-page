interface TestimonialCardProps {
  name: string
  text: string
  image: string
  stars: number
}

export default function TestimonialCard({ name, text, image, stars }: TestimonialCardProps) {
  const rating = Math.min(5, Math.max(0, Math.round(stars)))
  return (
    <figure className="landing-card testimonial-card">
      <img src={image} alt={`Avatar ilustrativo de ${name}`} width={80} height={80} />
      <blockquote><p>{text}</p></blockquote>
      <p aria-label={`${rating} de 5 estrelas`}><span aria-hidden="true">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span></p>
      <figcaption>{name} · exemplo fictício</figcaption>
    </figure>
  )
}
