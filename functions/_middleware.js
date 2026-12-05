// One address for the whole site: amplifygrowthstudio.com (without www) sends visitors and Google
// to www.amplifygrowthstudio.com with a permanent redirect (301). Path and query stay the same.
// Every other address (www, the pages.dev previews) passes through untouched.
export const onRequest = async ({ request, next }) => {
  const url = new URL(request.url);
  if (url.hostname === 'amplifygrowthstudio.com') {
    url.hostname = 'www.amplifygrowthstudio.com';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  return next();
};
