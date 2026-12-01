import React from "react";

import QualityControl from "../../components/production/QualityControl";

/**
 * This page replaces the old ProductionControlPage.jsx, which was a
 * near-exact duplicate of the QualityControl component already used
 * on the main Production dashboard (same stats, same inspection list,
 * same layout — just re-typed). Rather than maintain two copies of the
 * same screen, this route now renders the shared component directly.
 *
 * If you need this page to show a different data set than the
 * dashboard widget, pass props through here instead of duplicating
 * the component.
 */
function QualityControlPage() {
  return <QualityControl />;
}

export default QualityControlPage;