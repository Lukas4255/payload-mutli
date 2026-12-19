const redirects = async () => {
  // Tenants are resolved by their apex domain, so send every www host to its apex.
  const wwwRedirect = {
    source: '/:path*',
    destination: 'https://:domain/:path*',
    has: [
      {
        type: 'host',
        value: 'www\\.(?<domain>.+)',
      },
    ],
    permanent: true,
  }

  const redirects = [wwwRedirect]

  return redirects
}

export default redirects
