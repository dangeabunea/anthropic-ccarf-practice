# About me

The [About me spec](../specs/about-me.md) replaces the short editorial
statement currently rendered inline in the router. The header already links
to `#about`. The build must publish the selected portrait for the first time.

1. Add a navigation test for the author, credentials, story section, portrait
   and the blog and course destinations. Check that credentials appear in the
   final section. Observe the failure on the existing implementation.
2. Add the first-person page to the navigation views. Update the header and
   route label, keeping the existing address and shared footer.
3. Use the approved portrait and the [Rose Studio guide](../game/visual-design.md).
   Balance the portrait with the shortened intro and stack them on narrow screens.
4. Run the site tests and build. Inspect header navigation, direct entry,
   image loading and both link destinations in a browser, including narrow layout.
