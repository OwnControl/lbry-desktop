import React from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import * as ICONS from "constants/icons";
import Page from "component/page";
import ClaimPreviewTile from "component/claimPreviewTile";
import Icon from "component/common/icon";
import Paginate from "component/common/paginate";
import { makeSelectHistoryForPage, selectHistoryPageCount } from "redux/selectors/content";

export default function NavigationHistoryPage() {
  const { search } = useLocation();
  const requestedPage = Number(new URLSearchParams(search).get("page"));
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const selectPage = React.useMemo(() => makeSelectHistoryForPage(page - 1), [page]);
  const historyItems: { uri: string }[] = useSelector(selectPage);
  const pageCount = useSelector(selectHistoryPageCount);

  return (
    // @ts-expect-error - TS2740 (ts-migration)
    <Page fullWidthPage>
      <div className="claim-grid__wrapper">
        <h1 className="claim-grid__header">
          <Icon className="claim-grid__header-icon" sectionIcon icon={ICONS.HISTORY} size={20} />
          <span className="claim-grid__title">{__("History")}</span>
        </h1>
        {historyItems.length > 0 ? (
          <ul className="claim-grid">
            {historyItems.map(({ uri }) => (
              <ClaimPreviewTile key={uri} uri={uri} />
            ))}
          </ul>
        ) : (
          <p>{__("Your history is empty")}</p>
        )}
        {pageCount > 1 && <Paginate totalPages={pageCount} />}
      </div>
    </Page>
  );
}
