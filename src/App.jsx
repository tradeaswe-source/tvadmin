import { Routes, Route, Navigate } from 'react-router-dom';

import Dashboard from './pages/Dashboard';
import ManageUsers from './pages/ManageUsers/ManageUsers';
import IdVerification from './pages/verification/IdVerification';
import FacialVerification from './pages/verification/FacialVerification';
import AddressVerification from './pages/verification/AddressVerification';
import Messaging from './pages/Messaging';
import Browsinghistory from './pages/BrowsingHistory';
import TradeSettings from './pages/trades/TradeSettings';
import AccountsPackage from './pages/AccountPackage/AccountPackage';
import PopupForm from './pages/popup/PopupForm';
import PopupInvoice from './pages/popup/PopupInvoice';
import PopupMessages from './pages/popup/PopupMessages';
import Deposit from './pages/transactions/Deposit';
import Withdrawal from './pages/transactions/Withdrawal';
import UpgradeInvoice from './pages/transactions/UpgradeInvoice';
import OtherInvoice from './pages/transactions/OtherInvoice';
import BotInvoice from './pages/transactions/BotInvoice';
import AssignmentsPopup from './pages/assignments/AssignmentsPopup';
import AssignmentsForms from './pages/assignments/AssignmentsForms';
import AssignmentsInvoice from './pages/assignments/AssignmentsInvoice';
import WithdrawalToken from './pages/WithdrawalToken';
import TicketsAdmin from './products/TicketsAdmin';
import LoginPage from './auth/LoginPage';

import MiningOverview from './pages/mining/MiningOverview';
import MiningPools from './pages/mining/MiningPools';
import MiningEquipment from './pages/mining/MiningEquipment';
import MiningSessions from './pages/mining/MiningSessions';
import MiningRewards from './pages/mining/MiningRewards';
import MiningBoosters from './pages/mining/MiningBoosters';
import MiningAnalytics from './pages/mining/MiningAnalytics';
import MiningUserStats from './pages/mining/MiningUserStats';

import DepositSystems from './pages/settings/DepositSystems';
import { CryptoDeposits } from './products/CryptoAdmin';
import CurrenciesSettings from './pages/settings/CurrenciesSettings';
import SiteSettings from './pages/settings/SiteSettings/SiteSettings';
import WithdrawalSettings from './pages/settings/WithdrawalSettings';
import TradingMode from './pages/settings/TradingMode';
import Appearance from './pages/settings/Appearance';

// Copy Trading imports
import Copytrading from './pages/copytrading/Copytrading';
import CopiedTrades from './pages/copytrading/CopiedTrades';
import TraderTrades from './pages/copytrading/TraderTrades';
import TraderManagement from './pages/copytrading/TraderManagement';
import TraderEdit from './pages/copytrading/TraderEdit';
// import CopyTradingAnalytics from './pages/copytrading/CopyTradingAnalytics'; // Comment out for now

import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import PageNotFound from './components/PageNotFound';
import ProtectedRoute from './components/ProtectedRoute';

import ProductsOverview from './products/ProductsOverview';
import StakingAdmin from './products/StakingAdmin';
import StocksAdmin from './products/StocksAdmin';
import InstrumentsAdmin from './products/InstrumentsAdmin';
import { ColdStorageAdmin, WalletsAdmin } from './products/VaultsCardsWallets';
import { CardSettings, CardInvoices } from './products/CardSystem';
import { SmartTraderAdmin, BotInvoices } from './products/SmartTraderAdmin';
import { BlogAdmin } from './products/BlogAdmin';
import { FaqAdmin } from './products/FaqAdmin';
import { RewardsAdmin, RewardInvoices } from './products/RewardsAdmin';
import { MarketsAdmin, PackageTradesAdmin, MiningCatalogAdmin, NotificationsAdmin } from './products/TradingOps';

function App() {
  return (
    <>
      <Routes>
        {/* Public route */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="users" element={<ManageUsers />} />

          {/* Settings */}
          <Route path="settings">
            <Route index element={<DepositSystems />} />
            <Route path="depositsettings" element={<DepositSystems />} />
            <Route path="currency" element={<CurrenciesSettings />} />
            <Route path="sitesettings" element={<SiteSettings />} />
            <Route path="withdrawalsettings" element={<WithdrawalSettings />} />
            <Route path="trading-mode" element={<TradingMode />} />
            <Route path="appearance" element={<Appearance />} />
          </Route>

          {/* Copy Trading */}
          <Route path="copy-trading">
            <Route index element={<Copytrading />} />
            <Route path="traders" element={<Copytrading />} />
            <Route path="copied-trades" element={<CopiedTrades />} />
             <Route path="trader/:traderId/trades" element={<TraderTrades />} />
             <Route path="trader-management" element={<TraderManagement />} />
             <Route path="trader/:traderId/edit" element={<TraderEdit />} />
            {/* <Route path="analytics" element={<CopyTradingAnalytics />} /> */}
          </Route>

          <Route path="products">
            <Route index element={<ProductsOverview />} />
            <Route path="staking" element={<StakingAdmin />} />
            <Route path="stocks" element={<StocksAdmin />} />
            <Route path="instruments" element={<InstrumentsAdmin />} />
            <Route path="cold-storage" element={<ColdStorageAdmin />} />
            <Route path="cards" element={<Navigate to="/card-invoices" replace />} />
            <Route path="wallets" element={<WalletsAdmin />} />
            <Route path="markets" element={<MarketsAdmin />} />
            <Route path="packages" element={<PackageTradesAdmin />} />
          </Route>
          <Route path="notifications" element={<NotificationsAdmin />} />

          <Route path="mining">
            <Route index element={<MiningOverview />} />
            <Route path="catalog" element={<MiningCatalogAdmin />} />
            <Route path="overview" element={<MiningOverview />} />
            <Route path="pools" element={<MiningPools />} />
            <Route path="equipment" element={<MiningEquipment />} />
            <Route path="sessions" element={<MiningSessions />} />
            <Route path="rewards" element={<MiningRewards />} />
            <Route path="boosters" element={<MiningBoosters />} />
            <Route path="analytics" element={<MiningAnalytics />} />
            <Route path="user-stats" element={<MiningUserStats />} />
          </Route>

          {/* Verification */}
          <Route path="verification">
            <Route index element={<IdVerification />} />
            <Route path="id" element={<IdVerification />} />
            <Route path="facial" element={<FacialVerification />} />
            <Route path="address" element={<AddressVerification />} />
          </Route>

          {/* Other routes */}
          <Route path="messaging" element={<Messaging />} />
          <Route path="browsinghistory" element={<Browsinghistory />} />


          <Route path="trades">
            <Route index element={<Navigate to="/trades/packages" replace />} />
            <Route path="active" element={<Navigate to="/trades/packages" replace />} />
            <Route path="packages" element={<PackageTradesAdmin />} />
            <Route path="markets" element={<MarketsAdmin />} />
            <Route path="settings" element={<TradeSettings />} />
          </Route>

          <Route path="cards/*" element={<Navigate to="/card-invoices" replace />} />

          <Route path="card-settings" element={<CardSettings />} />
          <Route path="ai-smart-trader" element={<SmartTraderAdmin />} />
          <Route path="blog" element={<BlogAdmin />} />
          <Route path="faq" element={<FaqAdmin />} />
          <Route path="rewards" element={<RewardsAdmin />} />
          <Route path="reward-invoices" element={<RewardInvoices />} />
          <Route path="card-invoices" element={<CardInvoices />} />
          <Route path="accounts-package" element={<AccountsPackage />} />

          <Route path="popup">
            <Route index element={<PopupForm />} />
            <Route path="form" element={<PopupForm />} />
            <Route path="invoice" element={<PopupInvoice />} />
            <Route path="messages" element={<PopupMessages />} />
          </Route>

          <Route path="transactions">
            <Route index element={<Deposit />} />
            <Route path="deposit" element={<Deposit />} />
            <Route path="crypto-deposits" element={<CryptoDeposits />} />
            <Route path="withdrawal" element={<Withdrawal />} />
            <Route path="upgrade-invoice" element={<UpgradeInvoice />} />
            <Route path="other-invoice" element={<OtherInvoice />} />
            <Route path="bot-invoice" element={<BotInvoices />} />
            <Route path="card-invoice" element={<CardInvoices />} />
          </Route>

          <Route path="assignments">
            <Route index element={<AssignmentsPopup />} />
            <Route path="popup" element={<AssignmentsPopup />} />
            <Route path="forms" element={<AssignmentsForms />} />
            <Route
              path="invoice"
              element={
                <ErrorBoundary>
                  <AssignmentsInvoice />
                </ErrorBoundary>
              }
            />
          </Route>

          <Route path="withdrawal-token" element={<WithdrawalToken />} />
          <Route path="support" element={<TicketsAdmin />} />
        </Route>

        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  );
}

export default App;