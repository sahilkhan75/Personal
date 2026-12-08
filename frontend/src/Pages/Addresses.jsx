
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, MapPin, Pencil, Trash2, Check, X } from "lucide-react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const emptyAddress = {
    fullName: "",
    phone: "",
    pincode: "",
    addressLine: "",
    landmark: "",
    city: "",
    state: "",
    addressType: "Home",
};

export default function Addresses() {
    const { user, setDefaultAddressId } = useAuth();
    const [addresses, setAddresses] = useState([]);
    const [form, setForm] = useState(emptyAddress);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [defaultId, setDefaultId] = useState(user?.defaultAddressId || null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isCurrent = true;
        api.addresses.list()
            .then((result) => {
                if (!isCurrent) return;
                setAddresses(result);
                setDefaultId(user?.defaultAddressId || result[0]?.id || null);
            })
            .catch((requestError) => {
                if (isCurrent) {
                    setError(requestError.message || "Unable to load saved addresses.");
                }
            })
            .finally(() => {
                if (isCurrent) setIsLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [user?.defaultAddressId]);

    const updateField = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
        setMessage("");
    };

    const openAddForm = () => {
        setForm(emptyAddress);
        setEditingId(null);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    const openEditForm = (address) => {
        setForm({
            fullName: address.fullName,
            phone: address.phone,
            pincode: address.pincode,
            addressLine: address.addressLine,
            landmark: address.landmark || "",
            city: address.city,
            state: address.state,
            addressType: address.addressType,
        });

        setEditingId(address.id);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyAddress);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
            setError("Enter a valid 10-digit Indian mobile number.");
            return;
        }

        if (!/^\d{6}$/.test(form.pincode.trim())) {
            setError("Enter a valid 6-digit PIN code.");
            return;
        }

        const cleanedAddress = {
            ...form,
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            pincode: form.pincode.trim(),
            addressLine: form.addressLine.trim(),
            landmark: form.landmark.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
        };

        try {
            if (editingId) {
                const updated = await api.addresses.update(editingId, cleanedAddress);
                setAddresses((previous) => previous.map((address) =>
                    address.id === editingId ? updated : address
                ));
            } else {
                const created = await api.addresses.create(cleanedAddress);
                setAddresses((previous) => [...previous, created]);
                if (addresses.length === 0) {
                    setDefaultId(created.id);
                    setDefaultAddressId(created.id);
                }
            }
            setMessage(editingId ? "Address updated." : "Address saved.");
            closeForm();
        } catch (requestError) {
            setError(requestError.message || "Unable to save this address.");
        }
    };

    const deleteAddress = async (id) => {
        if (!window.confirm("Are you sure you want to delete this address?")) {
            return;
        }

        try {
            await api.addresses.remove(id);
            const remaining = addresses.filter((address) => address.id !== id);
            setAddresses(remaining);
            if (defaultId === id) {
                const nextDefaultId = remaining[0]?.id || null;
                setDefaultId(nextDefaultId);
                setDefaultAddressId(nextDefaultId);
            }
            setMessage("Address deleted.");
            setError("");
        } catch (requestError) {
            setError(requestError.message || "Unable to delete this address.");
        }
    };

    const makeDefault = async (id) => {
        try {
            await api.addresses.setDefault(id);
            setDefaultId(id);
            setDefaultAddressId(id);
            setMessage("Default address updated.");
            setError("");
        } catch (requestError) {
            setError(requestError.message || "Unable to update the default address.");
        }
    };

    return (
        <main className="addresses-page">
            <div className="addresses-breadcrumb">
                <Link to="/">HOME</Link>
                <span>/</span>
                <Link to="/account">MY ACCOUNT</Link>
                <span>/</span>
                <span>DELIVERY ADDRESSES</span>
            </div>

            <section className="addresses-heading">
                <div>
                    <p className="addresses-eyebrow">YOUR PERSONAL SPACE</p>
                    <h1>DELIVERY <span>ADDRESSES</span></h1>
                    <p className="addresses-subtitle">
                        Keep your delivery details ready for your next order.
                    </p>
                </div>

                <button
                    className="addresses-add-button"
                    onClick={openAddForm}
                >
                    <Plus size={17} />
                    ADD NEW ADDRESS
                </button>
            </section>

            <nav className="addresses-account-nav">
                <Link to="/account">OVERVIEW</Link>
                <Link to="/orders">MY ORDERS</Link>
                <Link to="/addresses" className="active">
                    DELIVERY ADDRESSES
                </Link>
                <Link to="/wishlist">WISHLIST</Link>
            </nav>

            <section className="addresses-content">
                {isLoading && (
                    <p className="py-8 text-sm text-neutral-500">
                        Loading saved addresses…
                    </p>
                )}
                {error && <p role="alert" className="address-form-error">{error}</p>}
                {message && <p role="status" className="py-3 text-sm text-green-800">{message}</p>}
                <div className="addresses-list-heading">
                    <h2>SAVED ADDRESSES</h2>
                    <span>{addresses.length} SAVED</span>
                </div>

                {showForm && (
                    <form
                        className="address-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="address-form-heading">
                            <div>
                                <p className="addresses-eyebrow">
                                    {editingId ? "UPDATE DETAILS" : "NEW DETAILS"}
                                </p>
                                <h2>
                                    {editingId
                                        ? "EDIT ADDRESS"
                                        : "ADD A NEW ADDRESS"}
                                </h2>
                            </div>

                            <button
                                type="button"
                                className="address-close-button"
                                onClick={closeForm}
                                aria-label="Close address form"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="address-form-grid">
                            <label>
                                FULL NAME *
                                <input
                                    name="fullName"
                                    value={form.fullName}
                                    onChange={updateField}
                                    required
                                    maxLength={100}
                                    autoComplete="name"
                                    placeholder="Enter full name"
                                />
                            </label>

                            <label>
                                MOBILE NUMBER *
                                <input
                                    name="phone"
                                    value={form.phone}
                                    onChange={updateField}
                                    required
                                    inputMode="numeric"
                                    maxLength={10}
                                    autoComplete="tel-national"
                                    placeholder="10-digit mobile number"
                                />
                            </label>

                            <label className="address-form-full">
                                ADDRESS *
                                <input
                                    name="addressLine"
                                    value={form.addressLine}
                                    onChange={updateField}
                                    required
                                    maxLength={200}
                                    autoComplete="street-address"
                                    placeholder="House number, street, area"
                                />
                            </label>

                            <label>
                                LANDMARK
                                <input
                                    name="landmark"
                                    value={form.landmark}
                                    onChange={updateField}
                                    maxLength={100}
                                    placeholder="Nearby landmark (optional)"
                                />
                            </label>

                            <label>
                                PIN CODE *
                                <input
                                    name="pincode"
                                    value={form.pincode}
                                    onChange={updateField}
                                    required
                                    inputMode="numeric"
                                    maxLength={6}
                                    autoComplete="postal-code"
                                    placeholder="6-digit PIN code"
                                />
                            </label>

                            <label>
                                CITY *
                                <input
                                    name="city"
                                    value={form.city}
                                    onChange={updateField}
                                    required
                                    maxLength={80}
                                    autoComplete="address-level2"
                                    placeholder="City"
                                />
                            </label>

                            <label>
                                STATE *
                                <input
                                    name="state"
                                    value={form.state}
                                    onChange={updateField}
                                    required
                                    maxLength={80}
                                    autoComplete="address-level1"
                                    placeholder="State"
                                />
                            </label>
                        </div>

                        <div className="address-type-selector">
                            <p>ADDRESS TYPE</p>

                            {["Home", "Work", "Other"].map((type) => (
                                <button
                                    type="button"
                                    key={type}
                                    className={
                                        form.addressType === type
                                            ? "selected"
                                            : ""
                                    }
                                    onClick={() =>
                                        setForm({ ...form, addressType: type })
                                    }
                                >
                                    {type}
                                </button>
                            ))}
                        </div>

                        {error && (
                            <p className="address-form-error" role="alert">
                                {error}
                            </p>
                        )}

                        <div className="address-form-actions">
                            <button
                                type="button"
                                className="address-cancel-button"
                                onClick={closeForm}
                            >
                                CANCEL
                            </button>

                            <button
                                type="submit"
                                className="address-save-button"
                            >
                                <Check size={16} />
                                SAVE ADDRESS
                            </button>
                        </div>
                    </form>
                )}

                {!isLoading && addresses.length > 0 ? (
                    <div className="addresses-grid">
                        {addresses.map((address) => {
                            const isDefault = defaultId === address.id;

                            return (
                                <article
                                    className={`address-card ${isDefault ? "default-address" : ""
                                        }`}
                                    key={address.id}
                                >
                                    <div className="address-card-top">
                                        <span className="address-type-label">
                                            <MapPin size={14} />
                                            {address.addressType}
                                        </span>

                                        {isDefault && (
                                            <span className="address-default-label">
                                                DEFAULT
                                            </span>
                                        )}
                                    </div>

                                    <h3>{address.fullName}</h3>
                                    <p>{address.addressLine}</p>

                                    {address.landmark && (
                                        <p>Near {address.landmark}</p>
                                    )}

                                    <p>
                                        {address.city}, {address.state} –{" "}
                                        {address.pincode}
                                    </p>

                                    <p className="address-phone">
                                        Mobile: {address.phone}
                                    </p>

                                    <div className="address-card-actions">
                                        <button
                                            onClick={() => openEditForm(address)}
                                            type="button"
                                        >
                                            <Pencil size={14} />
                                            EDIT
                                        </button>

                                        <button
                                            onClick={() => deleteAddress(address.id)}
                                            type="button"
                                        >
                                            <Trash2 size={14} />
                                            DELETE
                                        </button>

                                        {!isDefault && (
                                            <button
                                                className="address-set-default"
                                                onClick={() =>
                                                    makeDefault(address.id)
                                                }
                                                type="button"
                                            >
                                                SET AS DEFAULT
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    !isLoading && !showForm && (
                        <div className="addresses-empty">
                            <MapPin size={30} strokeWidth={1.2} />
                            <h3>NO SAVED ADDRESSES</h3>
                            <p>
                                Add a delivery address to make your next
                                checkout easier.
                            </p>
                            <button
                                onClick={openAddForm}
                                className="addresses-add-button"
                            >
                                <Plus size={17} />
                                ADD YOUR FIRST ADDRESS
                            </button>
                        </div>
                    )
                )}

            </section>
        </main>
    );
}
