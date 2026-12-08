
type PageBannerProps = {
  title: string
  subtitle: string
}

function PageBanner({ title, subtitle }: PageBannerProps) {
  return (
    <section className="page-banner">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </section>
  )
}

export default PageBanner
