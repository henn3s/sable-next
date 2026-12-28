<script lang="ts">
  import PageTitle from '#lib/ui/primitives/PageTitle.svelte';
</script>

<PageTitle title="Privacy Policy" />

<main class="privacy-page">
  <article class="privacy-content">
    <h1>Privacy Policy</h1>
    <p class="effective">Personal fork build</p>

    <p>
      Sable runs on your device and talks directly to the Matrix homeserver you choose. Your
      homeserver stores your account, messages and rooms under its own privacy policy. This personal
      fork does not operate a Sable service or collect account data.
    </p>

    <h2>Diagnostics</h2>
    <p>
      Sentry, error reporting and session replay are not used in this build. No diagnostic data is
      sent to the fork owner by the application.
    </p>

    <h2>Optional features</h2>
    <h3>Push notifications</h3>
    <p>The Sable push gateway is not configured. Push notifications through Sygnal are disabled.</p>

    <h3>GIF search</h3>
    <p>
      GIF searches and previews go directly to Giphy, which receives your IP address and search
      terms. When you pick a GIF, the app downloads it from Giphy and uploads it to your Matrix
      homeserver. You can optionally use your own Giphy API key; it is stored only on this device.
    </p>
    <p>
      Opening the share location dialog loads OpenStreetMap tiles. The point under the pin goes to
      your phone's maps service (Apple or Google) to look up its address, or, where that is
      unavailable, to the geocoding service this deployment configures, which answers from
      OpenStreetMap data. A place you search for goes the same way, only once you submit it.
    </p>

    <h3>Link previews and themes</h3>
    <p>The Sable link-preview service and remote theme catalog are not configured.</p>

    <h3>Maps and calls</h3>
    <p>
      Shared locations can load map tiles from OpenStreetMap. Calls and other Matrix features use
      the servers selected by you or your homeserver. Those services have their own privacy
      policies.
    </p>

    <h2>Your controls</h2>
    <p>
      Signing out removes your session and local data from the device, as does uninstalling the app.
      To delete your Matrix account, contact your homeserver administrator.
    </p>

    <h2>Changes</h2>
    <p>Changes to this policy are published with the fork's source code.</p>
  </article>
</main>

<style>
  .privacy-page {
    background: var(--surface-container);
    color: var(--surface-on-container);
    display: flex;
    justify-content: center;
    min-height: 100dvh;
    padding: var(--space-700) var(--page-gutter);
  }

  .privacy-content {
    max-width: 42rem;
    width: 100%;
  }

  .privacy-content h1 {
    font-size: var(--font-size-display);
    margin: 0;
  }

  .privacy-content h2 {
    font-size: var(--font-size-heading);
    line-height: var(--line-height-heading);
    margin: var(--space-700) 0 var(--space-200);
  }

  .privacy-content h3 {
    font-size: var(--font-size-subheading);
    margin: var(--space-500) 0 var(--space-100);
  }

  .privacy-content p {
    margin: 0 0 var(--space-300);
  }

  .effective {
    color: var(--surface-var-on-container);
  }
</style>
