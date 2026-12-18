import { AddressModel } from "./address.mod";
import { BulkOrderInquiryModel, type BulkOrderLine } from "./bulk-order-inquiry.mod";
import { CartItemModel } from "./cart-item.mod";
import { CartModel } from "./cart.mod";
import { CategoryModel } from "./category.mod";
import { CollectionModel } from "./collection.mod";
import { ContactMessageModel } from "./contact-message.mod";
import { CouponModel } from "./coupon.mod";
import { FabricModel } from "./fabric.mod";
import {
	InquiryAttachmentModel,
	InquiryDraftModel,
	InquiryEventModel,
	InquiryLineModel,
	InquirySampleModel,
	type SizeBreakdown,
} from "./inquiry.mod";
import { JournalPostModel } from "./journal-post.mod";
import { MeasurementProfileModel, type Measurements } from "./measurement-profile.mod";
import { MtmRequestModel, type MtmStyle } from "./mtm-request.mod";
import { NewsletterSubscriberModel } from "./newsletter-subscriber.mod";
import { OrderItemModel } from "./order-item.mod";
import { OrderModel } from "./order.mod";
import { ProductCollectionModel } from "./product-collection.mod";
import { ProductImageModel } from "./product-image.mod";
import { ProductVariantModel } from "./product-variant.mod";
import { ProductModel } from "./product.mod";
import { QuotationLineModel, QuotationModel } from "./quotation.mod";
import { ReviewModel } from "./review.mod";
import { SETTING_KEYS, SettingModel, type SettingKey } from "./setting.mod";
import { WishlistItemModel } from "./wishlist-item.mod";
import { WishlistModel } from "./wishlist.mod";

//* `as` names are the JSON keys the API returns for eager-loaded relations

CategoryModel.hasMany(ProductModel, { as: "products", foreignKey: "categoryId" });
ProductModel.belongsTo(CategoryModel, { as: "category", foreignKey: "categoryId" });

FabricModel.hasMany(ProductModel, { as: "products", foreignKey: "fabricId" });
ProductModel.belongsTo(FabricModel, { as: "fabric", foreignKey: "fabricId" });

ProductModel.hasMany(ProductImageModel, { as: "images", foreignKey: "productId" });
ProductImageModel.belongsTo(ProductModel, { as: "product", foreignKey: "productId" });

ProductModel.hasMany(ProductVariantModel, { as: "variants", foreignKey: "productId" });
ProductVariantModel.belongsTo(ProductModel, { as: "product", foreignKey: "productId" });

ProductModel.hasMany(ReviewModel, { as: "reviews", foreignKey: "productId" });
ReviewModel.belongsTo(ProductModel, { as: "product", foreignKey: "productId" });

ProductModel.belongsToMany(CollectionModel, {
	as: "collections",
	through: ProductCollectionModel,
	foreignKey: "productId",
	otherKey: "collectionId",
});
CollectionModel.belongsToMany(ProductModel, {
	as: "products",
	through: ProductCollectionModel,
	foreignKey: "collectionId",
	otherKey: "productId",
});

CartModel.hasMany(CartItemModel, { as: "items", foreignKey: "cartId" });
CartItemModel.belongsTo(CartModel, { as: "cart", foreignKey: "cartId" });
CartItemModel.belongsTo(ProductVariantModel, { as: "variant", foreignKey: "variantId" });
CartModel.belongsTo(CouponModel, { as: "coupon", foreignKey: "couponId" });

WishlistModel.hasMany(WishlistItemModel, { as: "items", foreignKey: "wishlistId" });
WishlistItemModel.belongsTo(WishlistModel, { as: "wishlist", foreignKey: "wishlistId" });
WishlistItemModel.belongsTo(ProductModel, { as: "product", foreignKey: "productId" });

OrderModel.hasMany(OrderItemModel, { as: "items", foreignKey: "orderId" });
OrderItemModel.belongsTo(OrderModel, { as: "order", foreignKey: "orderId" });
OrderItemModel.belongsTo(ProductVariantModel, { as: "variant", foreignKey: "variantId" });
OrderModel.belongsTo(AddressModel, { as: "shippingAddress", foreignKey: "shippingAddressId" });
OrderModel.belongsTo(AddressModel, { as: "billingAddress", foreignKey: "billingAddressId" });
OrderModel.belongsTo(CouponModel, { as: "coupon", foreignKey: "couponId" });

MtmRequestModel.belongsTo(FabricModel, { as: "fabric", foreignKey: "fabricId" });
MtmRequestModel.belongsTo(MeasurementProfileModel, { as: "measurementProfile", foreignKey: "measurementProfileId" });

BulkOrderInquiryModel.hasMany(InquiryLineModel, { as: "lines", foreignKey: "inquiryId" });
InquiryLineModel.belongsTo(BulkOrderInquiryModel, { as: "inquiry", foreignKey: "inquiryId" });
InquiryLineModel.belongsTo(ProductModel, { as: "product", foreignKey: "productId" });
InquiryLineModel.belongsTo(FabricModel, { as: "fabric", foreignKey: "fabricId" });
BulkOrderInquiryModel.hasMany(InquirySampleModel, { as: "samples", foreignKey: "inquiryId" });
InquirySampleModel.belongsTo(FabricModel, { as: "fabric", foreignKey: "fabricId" });
BulkOrderInquiryModel.hasMany(InquiryAttachmentModel, { as: "attachments", foreignKey: "inquiryId" });
BulkOrderInquiryModel.hasMany(InquiryEventModel, { as: "events", foreignKey: "inquiryId" });
BulkOrderInquiryModel.hasMany(QuotationModel, { as: "quotations", foreignKey: "inquiryId" });
QuotationModel.belongsTo(BulkOrderInquiryModel, { as: "inquiry", foreignKey: "inquiryId" });
QuotationModel.hasMany(QuotationLineModel, { as: "lines", foreignKey: "quotationId" });

export {
	AddressModel,
	BulkOrderInquiryModel,
	CartItemModel,
	CartModel,
	CategoryModel,
	CollectionModel,
	ContactMessageModel,
	CouponModel,
	FabricModel,
	InquiryAttachmentModel,
	InquiryDraftModel,
	InquiryEventModel,
	InquiryLineModel,
	InquirySampleModel,
	JournalPostModel,
	MeasurementProfileModel,
	MtmRequestModel,
	NewsletterSubscriberModel,
	OrderItemModel,
	OrderModel,
	ProductCollectionModel,
	ProductImageModel,
	ProductModel,
	ProductVariantModel,
	QuotationLineModel,
	QuotationModel,
	ReviewModel,
	SETTING_KEYS,
	SettingModel,
	WishlistItemModel,
	WishlistModel,
};
export type { BulkOrderLine, Measurements, MtmStyle, SettingKey, SizeBreakdown };
