import { Request, Response, NextFunction } from "express";
import { OrganizationModel } from "../mongooseModels/OrganizationModel.js";
import { UserModel } from "../mongooseModels/UserModel.js";
import { SubscriptionModel } from "../mongooseModels/SubscriptionModel.js";
import { logActivity } from "../services/auditService.js";

export const createOrganization = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, slug, industry, email, phone, website, address, ownerEmail } = req.body;
    const initiatorId = (req as any).user.id;

    // Check if slug taken
    const existing = await OrganizationModel.findOne({ slug });
    if (existing) return res.status(400).json({ message: "Organization slug already exists" });

    // Handle Owner
    let owner = await UserModel.findOne({ email: ownerEmail });
    if (!owner) {
      return res.status(400).json({ message: "Owner user not found. Please create the user first." });
    }

    const organization = await OrganizationModel.create({
      name,
      slug,
      industry,
      email,
      phone,
      website,
      address,
      ownerId: owner._id,
      createdBy: initiatorId
    });

    // Update user to have this organizationId
    owner.organizationId = organization._id as any;
    await owner.save();

    await logActivity(initiatorId, "ORG_CREATED", `Registered new organization: ${name}`, { orgId: organization._id });

    res.status(201).json({ organization });
  } catch (error) {
    next(error);
  }
};

export const getOrganizations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizations = await OrganizationModel.find()
      .populate("ownerId", "name email")
      .sort({ createdAt: -1 });

    // For analytics, we can attach some counts
    const enrichedOrgs = await Promise.all(organizations.map(async (org) => {
      const userCount = await UserModel.countDocuments({ organizationId: org._id });
      const activeSubs = await SubscriptionModel.countDocuments({ 
        userId: org.ownerId, 
        status: "active" 
      });
      
      return {
        ...org.toObject(),
        analytics: {
          userCount,
          activeSubs
        }
      };
    }));

    res.json({ organizations: enrichedOrgs });
  } catch (error) {
    next(error);
  }
};

export const updateOrganization = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const initiatorId = (req as any).user.id;

    const org = await OrganizationModel.findByIdAndUpdate(id, updateData, { new: true });
    if (!org) return res.status(404).json({ message: "Organization not found" });

    await logActivity(initiatorId, "ORG_UPDATED", `Updated organization ${org.name} details.`, { orgId: id });

    res.json({ organization: org });
  } catch (error) {
    next(error);
  }
};

export const deleteOrganization = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const initiatorId = (req as any).user.id;

    const org = await OrganizationModel.findById(id);
    if (!org) return res.status(404).json({ message: "Organization not found" });

    // Optional: Unlink users from this org before deletion
    await UserModel.updateMany({ organizationId: id }, { $unset: { organizationId: "" } });
    
    await OrganizationModel.findByIdAndDelete(id);
    
    await logActivity(initiatorId, "ORG_DELETED", `Deleted organization ${org.name}.`, { orgId: id });

    res.json({ message: "Organization deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const toggleOrgStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // active or suspended
    const initiatorId = (req as any).user.id;

    const org = await OrganizationModel.findByIdAndUpdate(id, { status }, { new: true });
    if (!org) return res.status(404).json({ message: "Organization not found" });

    await logActivity(initiatorId, "ORG_STATUS_CHANGED", `Changed status of ${org.name} to ${status}.`, { orgId: id, status });

    res.json({ organization: org });
  } catch (error) {
    next(error);
  }
};
