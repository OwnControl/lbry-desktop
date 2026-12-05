//@ts-nocheck
import { connect } from "react-redux";
import { doGetNewAddress, doUpdateBalance } from "redux/actions/wallet";
import WalletSetup from "./view";

// Refresh wallet details after setup finishes.
const perform = (dispatch: Dispatch) => ({
  onWalletReady: () => {
    dispatch(doGetNewAddress());
    dispatch(doUpdateBalance());
  },
});

export default connect(null, perform)(WalletSetup);
