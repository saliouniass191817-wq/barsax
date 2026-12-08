
export function Container({ className = '', children }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
}

export default function Section({ id, title, lead, className = '', children }) {
  return (
    <section id={id} className={`py-16 sm:py-24 ${className}`}>
      <Container>
        <div>
          {title && <h2 className="max-w-3xl text-4xl font-extrabold sm:text-5xl">{title}</h2>}
          {lead && <p className="mt-4 max-w-2xl text-lg opacity-80">{lead}</p>}
          {children}
        </div>
      </Container>
    </section>
  )
}
